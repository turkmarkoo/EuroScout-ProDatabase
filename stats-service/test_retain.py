import json,sqlite3,tempfile,unittest
from contextlib import closing
from pathlib import Path
from catalogue import build
from retain import retain_missing
from delta import export

class RetentionTests(unittest.TestCase):
 def make(self,path,n,stamp,points=10):
  source={'generated':stamp,'leagues':[{'meta':{'id':'test','name':'Test','season':'2026/27'},'teams':[{'code':'A','name':'A'}],'players':[{'id':'p'+str(i),'name':'Player '+str(i),'team':'A','g':3,'ppg':points,'country':'Slovenia','qualified':True} for i in range(n)]}]}
  with closing(sqlite3.connect(path)) as con:build(con,[source],[{'id':'SI','name':'Slovenia'}])
 def missing(self,old,new):
  with closing(sqlite3.connect(new)) as c:known={r[0] for r in c.execute('SELECT id FROM stats_rows')}
  with closing(sqlite3.connect(old)) as c:return [r[0] for r in c.execute('SELECT id FROM stats_rows') if r[0] not in known]
 def test_reviewed_exact_ids_preserve_history_and_original_timestamp(self):
  with tempfile.TemporaryDirectory() as temp:
   a,b=Path(temp)/'old.sqlite',Path(temp)/'new.sqlite';self.make(a,25,'2026-11-25');self.make(b,5,'2026-12-31',15);ids=self.missing(a,b)
   with self.assertRaisesRegex(ValueError,'Too many'):retain_missing(a,b)
   meta=retain_missing(a,b,reviewed_ids=ids);self.assertEqual(meta['records'],25);self.assertEqual(meta['coverage']['retainedPrevious'],20)
   with closing(sqlite3.connect(b)) as con:
    rows=[json.loads(r[0]) for r in con.execute('SELECT payload FROM stats_rows')]
    retained=[r for r in rows if r.get('coverage',{}).get('retainedPrevious')]
    self.assertTrue(all(r['updated']=='2026-11-25' and r['coverage']['asOf']=='2026-11-25' and r['metrics']['ppg']==10 for r in retained))
    self.assertTrue(all(r['metrics']['ppg']==15 for r in rows if r not in retained))
    self.assertEqual(con.execute('SELECT count(*) FROM stats_nationalities').fetchone()[0],25)
   self.assertEqual(export(a,b,Path(temp)/'delta.sql')['removed'],0)
 def test_allowlist_does_not_authorize_other_missing_rows(self):
  with tempfile.TemporaryDirectory() as temp:
   a,b=Path(temp)/'old.sqlite',Path(temp)/'new.sqlite';self.make(a,25,'2026-11-25');self.make(b,5,'2026-12-31');ids=self.missing(a,b)
   with self.assertRaisesRegex(ValueError,'Too many'):retain_missing(a,b,reviewed_ids=ids[:-2])
 def test_no_missing_rows_keeps_projection_unchanged(self):
  with tempfile.TemporaryDirectory() as temp:
   a,b=Path(temp)/'old.sqlite',Path(temp)/'new.sqlite';self.make(a,5,'2026-11-25');self.make(b,6,'2026-12-31');self.assertIsNone(retain_missing(a,b))

if __name__=='__main__':unittest.main()
