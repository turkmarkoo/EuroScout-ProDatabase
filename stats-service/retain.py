"""Keep a small, explicit set of absent prior rows without claiming freshness."""
import hashlib,json,sqlite3
from contextlib import closing

def retain_missing(previous,candidate,limit=10,reviewed_ids=()):
    with closing(sqlite3.connect(previous)) as old,closing(sqlite3.connect(candidate)) as new:
        old.row_factory=new.row_factory=sqlite3.Row
        known={r[0] for r in new.execute('SELECT id FROM stats_rows')}
        missing=[r for r in old.execute('SELECT * FROM stats_rows') if r['id'] not in known]
        if not missing:return None
        # Only exact, previously reviewed row IDs bypass the small incidental-gap cap.
        # Unreviewed missing leagues or a broken loader still stop publication.
        reviewed=set(reviewed_ids)
        unreviewed=[r for r in missing if r['id'] not in reviewed]
        if len(unreviewed)>limit or len(unreviewed)>max(1,len(known)*0.001):
            raise ValueError('Too many prior statistics rows are absent; retain the published index and review source coverage.')
        columns=[r['name'] for r in old.execute('PRAGMA table_info(stats_rows)')]
        labels=[]
        for row in missing:
            payload=json.loads(row['payload'])
            payload['coverage']={**payload.get('coverage',{}),'retainedPrevious':True,'asOf':payload.get('updated'),'message':'Previously published statistics retained; absent from the latest source projection and not newly verified.'}
            values=[json.dumps(payload,ensure_ascii=False) if key=='payload' else row[key] for key in columns]
            new.execute('INSERT INTO stats_rows('+','.join(columns)+') VALUES('+','.join('?' for _ in columns)+')',values)
            new.executemany('INSERT INTO stats_nationalities VALUES(?,?)',[(row['id'],r[0]) for r in old.execute('SELECT country FROM stats_nationalities WHERE row_id=?',(row['id'],))])
            labels.append(payload['name']+' ('+payload['season']+', as of '+str(payload.get('updated','unknown'))[:10]+')')
        meta=json.loads(new.execute("SELECT value FROM stats_meta WHERE key='catalogue'").fetchone()[0])
        prior=json.loads(old.execute("SELECT value FROM stats_meta WHERE key='catalogue'").fetchone()[0])
        scopes={(t['season'],t['competition'],t['id']) for t in meta['teams']}
        needed={(json.loads(r['payload'])['season'],json.loads(r['payload'])['competition'],json.loads(r['payload'])['teamId']) for r in missing}
        meta['teams'].extend(t for t in prior['teams'] if (t['season'],t['competition'],t['id']) in needed-scopes)
        rows=[json.loads(r[0]) for r in new.execute('SELECT payload FROM stats_rows ORDER BY id')]
        meta['records']=len(rows)
        meta['coverage']={**meta.get('coverage',{}),'retainedPrevious':len(missing),'retainedRows':labels,'message':'Older previously published statistics retained for '+', '.join(labels)+'. These rows were absent from the latest source projection and have not been newly verified.'}
        meta['version']=hashlib.sha256(json.dumps(rows,sort_keys=True).encode()).hexdigest()[:24]
        new.execute("UPDATE stats_meta SET value=? WHERE key='catalogue'",(json.dumps(meta,ensure_ascii=False),));new.commit()
        return meta
