/* Verified person metadata. NBA person IDs are shared across NBA, G League and
   Summer League; club membership and statistics are not inferred here. */
(function(root){'use strict';
// Verified identities for records previously cross-linked by imported aliases.
const distinctPeople=[
 {key:'robert-lee-bonham-2002',linkAliases:true,ids:['cze-9','cze-official-138828','fiba-bcl-398976','fiba-stat-bcl-398976','dragons-bcl-123-player-3309','dragons-cze-5-player-15337-team-41'],birthDate:'2002-04-14',source:'https://www.nbl.basketball/hrac/138828'},
 {key:'marcus-foster-2002',ids:['bbl-2004437','bbl-2001733','enbl-97','fiba-bcl-400006','fiba-stat-bcl-400006','dragons-bbl-329-player-1116'],birthDate:'2002-01-06',height:196,source:'https://www.telekom-baskets-bonn.de/presse/newsarchiv/mehr-als-ein-ersatz-marcus-foster-bleibt-in-bonn'},
 {key:'marcus-foster-1995',ids:['eurocup-010386','jbl-31','dragons-ec-97-player-1116','dragons-gre-335-player-4504'],birthDate:'1995-06-03',height:191,source:'https://www.paokbc.gr/en/news/team/3564-marcus-foster-joins-paok-on-a-two-year-deal'},
 {key:'stefan-todorovic-2002',ids:['aba-5708','slo-kzs-108676','gl-445','dragons-aba-1-player-5381','dragons-otp-331-player-1470'],name:'Stefan Todorovi\u0107',birthDate:'2002-12-04',source:'https://www.aba-liga.com/player/5708/26/1/stefan-todorovic/'},
 {key:'stefan-filipovic-1998',ids:['hun-A69342','hun-official-A69342','dragons-hun-9-player-174'],birthDate:'1998-02-05',source:'https://www.fiba.basketball/en/players/236098-stefan-filipovic'}
,...(root.EUROSCOUT_FIBA_ROSTER_UPDATES?.reviewedIdentities||[])];
const distinctIds=new Map(distinctPeople.flatMap(p=>p.ids.map(id=>[id,p])));
// Nitra Blue Wings: reviewed Basketliga person IDs use SURNAME, Given name.
// Keep those IDs as aliases of the complete FIBA profiles, including historical
// stats and saved notes. This is an exact provider crosswalk, never a name rule.
const rosterAliases=[
 {"name":"Tristan Ikpe","fibaId":"350152","ids":["fiba-fec-350152","dragons-fec-127-player-3744","slovakia-official-svk:1035827","dragons-svk-883-player-3007"]},
 {"name":"Tamario Adley","fibaId":"424007","ids":["fiba-fec-424007","dragons-fec-127-player-3741","slovakia-official-svk:1035829","dragons-svk-883-player-3008"]},
 {"name":"Peter Kovacik","fibaId":"300932","ids":["fiba-fec-300932","dragons-fec-127-player-3739","slovakia-official-svk:1035826","dragons-svk-883-player-3009"]},
 {"name":"Morgan Safford","fibaId":"426038","ids":["fiba-fec-426038","dragons-fec-127-player-3738","slovakia-official-svk:1036960","dragons-svk-883-player-3010"]},
 {"name":"Tariq Ingraham","fibaId":"424000","ids":["fiba-fec-424000","dragons-fec-127-player-3735","slovakia-official-svk:1035828","dragons-svk-883-player-3011"]},
 {"name":"Alex Halenar","fibaId":"423225","ids":["fiba-fec-423225","dragons-fec-127-player-3743","slovakia-official-svk:1035825","dragons-svk-883-player-3012"]},
 {"name":"Dale Bonner","fibaId":"374260","ids":["fiba-fec-374260","dragons-fec-127-player-3742","slovakia-official-svk:1036759","dragons-svk-883-player-3013"]},
 {"name":"Michael Fusek","fibaId":"186128","ids":["fiba-fec-186128","dragons-fec-127-player-3737","slovakia-official-svk:1035824","dragons-svk-883-player-3015"]},
 {"name":"Lubomir Urban","fibaId":"301765","ids":["fiba-fec-301765","dragons-fec-127-player-3736","slovakia-official-svk:1035821","dragons-svk-883-player-3016"]},
 {"name":"Grant Asman","fibaId":"424005","ids":["fiba-fec-424005","dragons-fec-127-player-4121","slovakia-official-svk:1035830","dragons-svk-883-player-3017"]},
 {"name":"Lukas Bolek","fibaId":"224830","ids":["fiba-fec-224830","dragons-fec-127-player-3734","slovakia-official-svk:1035822","dragons-svk-883-player-3018"]},
 {"name":"Adam Galko","fibaId":"290312","ids":["fiba-fec-290312","dragons-fec-127-player-3740","slovakia-official-svk:1035820","dragons-svk-883-player-3014"]},
 {"name":"Maros Simko","fibaId":"299060","ids":["fiba-fec-299060","dragons-fec-127-player-4122","slovakia-official-svk:1035823","dragons-svk-883-player-3160"]},
 {"name":"Javaunte Hawkins","fibaId":"378160","ids":["fiba-fec-378160","dragons-fec-127-player-4669","slovakia-official-svk:1039472","dragons-svk-883-player-4711"]},
 {"name":"Judah Brown","fibaId":"397709","ids":["fiba-fec-397709","dragons-fec-127-player-789","slovakia-official-svk:1039831","dragons-svk-883-player-5432"]}
];
// Danish spelling/full-name variants reviewed against Basketligaen's official
// squads and accepted box scores on 2027-01-02. Exact provider IDs only: this
// list is not a fuzzy-name rule. Every original ID remains available for notes,
// manual edits, portraits, past seasons and competition-specific statistics.
// Conflicting Mads Daugaard / Magnus Larsen biographies remain unmerged.
const denmarkAliases=[
 {"officialId":"1887576","name":"Oskar Fløng Vanner","ids":["denmark-official-1887576","denmark-rg203569-rgteam-2527"],"source":"https://www.basketligaen.dk/api/sports-v2/athletes/by-team-uuid/rfo82vr830","team":"Holbæk-Stenhus","preferredId":"denmark-rg203569-rgteam-2527"},
 {"officialId":"2404639","name":"Anders Jellesmark","ids":["denmark-official-2404639","denmark-rg244350-rgteam-2096"],"source":"https://www.basketligaen.dk/api/sports-v2/athletes/by-team-uuid/rfo82vr830","team":"Holbæk-Stenhus","preferredId":"denmark-rg244350-rgteam-2096"},
 {"officialId":"2779432","name":"Sebastian Reumert","ids":["denmark-official-2779432","denmark-rg269315"],"source":"https://www.basketligaen.dk/api/sports-v2/athletes/by-team-uuid/rfo82vr830","team":"Holbæk-Stenhus","preferredId":"denmark-rg269315"},
 {"officialId":"2777481","name":"Otto Jernberg-Sørensen","ids":["denmark-official-2777481","denmark-rg220971"],"source":"https://www.basketligaen.dk/api/gameday/boxscore/beom0w7lc1","team":"Holbæk-Stenhus","preferredId":"denmark-rg220971"},
 {"officialId":"2380378","name":"Julius Aabling","ids":["denmark-official-2380378","denmark-rg243404-rgteam-2527"],"source":"https://www.basketligaen.dk/api/sports-v2/athletes/by-team-uuid/rfo82vr830","team":"Holbæk-Stenhus","preferredId":"denmark-rg243404-rgteam-2527"},
 {"officialId":"2385172","name":"Malthe Aabling","ids":["denmark-official-2385172","denmark-rg242771-rgteam-2527"],"source":"https://www.basketligaen.dk/api/sports-v2/athletes/by-team-uuid/rfo82vr830","team":"Holbæk-Stenhus","preferredId":"denmark-rg242771-rgteam-2527"},
 {"officialId":"2788597","name":"Oskar Harring Østoft","ids":["denmark-official-2788597","denmark-rg236559"],"source":"https://www.basketligaen.dk/api/sports-v2/athletes/by-team-uuid/rfo82vr830","team":"Holbæk-Stenhus","preferredId":"denmark-rg236559"},
 {"officialId":"1633880","name":"Sharif Barfi","ids":["denmark-official-1633880","denmark-rg176156-rgteam-1239"],"source":"https://www.basketligaen.dk/api/sports-v2/athletes/by-team-uuid/gvvuxe9ysw","team":"Randers Cimbria","preferredId":"denmark-rg176156-rgteam-1239"},
 {"officialId":"2787439","name":"Kuluel Madding","ids":["denmark-official-2787439","denmark-rg162011"],"source":"https://www.basketligaen.dk/api/gameday/boxscore/xdi5uyoteo","team":"Randers Cimbria","preferredId":"denmark-rg162011"},
 {"officialId":"175351","name":"Anton Lønstrup Hansen","ids":["denmark-official-175351","denmark-rg98316-rgteam-1239"],"source":"https://www.basketligaen.dk/api/sports-v2/athletes/by-team-uuid/gvvuxe9ysw","team":"Randers Cimbria","preferredId":"denmark-rg98316-rgteam-1239"},
 {"officialId":"2486702","name":"Elliot Maximus Jean Holm","ids":["denmark-official-2486702","denmark-rg210210-rgteam-1993"],"source":"https://www.basketligaen.dk/api/gameday/boxscore/xdi5uyoteo","team":"Randers Cimbria","preferredId":"denmark-rg210210-rgteam-1993"},
 {"officialId":"667275","name":"Bakir Serdarevic","ids":["denmark-official-667275","denmark-rg109232-rgteam-1239"],"source":"https://www.basketligaen.dk/api/sports-v2/athletes/by-team-uuid/gvvuxe9ysw","team":"Randers Cimbria","preferredId":"denmark-rg109232-rgteam-1239"},
 {"officialId":"288488","name":"Adama Darboe","ids":["denmark-official-288488","denmark-rg38974-rgteam-1239"],"source":"https://www.basketligaen.dk/api/sports-v2/athletes/by-team-uuid/gvvuxe9ysw","team":"Randers Cimbria","preferredId":"denmark-rg38974-rgteam-1239"},
 {"officialId":"2078538","name":"Kean Tyrese Owolabi Dada","ids":["denmark-official-2078538","denmark-rg218589-rgteam-913"],"source":"https://www.basketligaen.dk/api/gameday/boxscore/fxfvaszseh","team":"Svendborg Rabbits","preferredId":"denmark-rg218589-rgteam-913"},
 {"officialId":"2288767","name":"Magnus Darling Sørensen","ids":["denmark-official-2288767","denmark-rg219494-rgteam-913"],"source":"https://www.basketligaen.dk/api/sports-v2/athletes/by-team-uuid/kgmhwo9l5d","team":"Svendborg Rabbits","preferredId":"denmark-rg219494-rgteam-913"},
 {"officialId":"2075359","name":"Gabriel Johan Vogel","ids":["denmark-official-2075359","denmark-rg218587-rgteam-913"],"source":"https://www.basketligaen.dk/api/gameday/boxscore/oda8fg47ul","team":"Svendborg Rabbits","preferredId":"denmark-rg218587-rgteam-913"},
 {"officialId":"1673838","name":"David Fischer Hockerup","ids":["denmark-official-1673838","denmark-rg139002-rgteam-913"],"source":"https://www.basketligaen.dk/api/sports-v2/athletes/by-team-uuid/kgmhwo9l5d","team":"Svendborg Rabbits","preferredId":"denmark-rg139002-rgteam-913"},
 {"officialId":"2785385","name":"Albert Jespersen","ids":["denmark-official-2785385","denmark-rg269281"],"source":"https://www.basketligaen.dk/api/sports-v2/athletes/by-team-uuid/kgmhwo9l5d","team":"Svendborg Rabbits","preferredId":"denmark-rg269281"},
 {"officialId":"531539","name":"Adam Heede-Andersen","ids":["denmark-official-531539","denmark-rg53285-rgteam-913"],"source":"https://www.basketligaen.dk/api/sports-v2/athletes/by-team-uuid/kgmhwo9l5d","team":"Svendborg Rabbits","preferredId":"denmark-rg53285-rgteam-913"},
 {"officialId":"2212944","name":"William Jelle","ids":["denmark-official-2212944","denmark-rg229191-rgteam-913"],"source":"https://www.basketligaen.dk/api/sports-v2/athletes/by-team-uuid/kgmhwo9l5d","team":"Svendborg Rabbits","preferredId":"denmark-rg229191-rgteam-913"},
 {"officialId":"905599","name":"Liam Churchill Sørensen","ids":["denmark-official-905599","denmark-rg109233-rgteam-922"],"source":"https://www.basketligaen.dk/api/sports-v2/athletes/by-team-uuid/hip2m60a45","team":"Horsens IC","preferredId":"denmark-rg109233-rgteam-922"},
 {"officialId":"2225733","name":"Dario Denjalic","ids":["denmark-official-2225733","denmark-rg219500-rgteam-922"],"source":"https://www.basketligaen.dk/api/sports-v2/athletes/by-team-uuid/hip2m60a45","team":"Horsens IC","preferredId":"denmark-rg219500-rgteam-922"},
 {"officialId":"2029440","name":"Tarik Edhemovic","ids":["denmark-official-2029440","denmark-rg216307-rgteam-922"],"source":"https://www.basketligaen.dk/api/sports-v2/athletes/by-team-uuid/hip2m60a45","team":"Horsens IC","preferredId":"denmark-rg216307-rgteam-922"},
 {"officialId":"337485","name":"Marius Kirkholt Sørensen","ids":["denmark-official-337485","denmark-rg109488-rgteam-922"],"source":"https://www.basketligaen.dk/api/sports-v2/athletes/by-team-uuid/hip2m60a45","team":"Horsens IC","preferredId":"denmark-rg109488-rgteam-922"},
 {"officialId":"380920","name":"Anton Gajda Harbo","ids":["denmark-official-380920","denmark-rg95251-rgteam-922"],"source":"https://www.basketligaen.dk/api/sports-v2/athletes/by-team-uuid/hip2m60a45","team":"Horsens IC","preferredId":"denmark-rg95251-rgteam-922"},
 {"officialId":"2348396","name":"Jamie Dada","ids":["denmark-official-2348396","denmark-rg219493-rgteam-921"],"source":"https://www.basketligaen.dk/api/sports-v2/athletes/by-team-uuid/hip2m60a45","team":"Horsens IC","preferredId":"denmark-rg219493-rgteam-921"},
 {"officialId":"2618809","name":"Benjamin Tang Dalgaard","ids":["denmark-official-2618809","denmark-rg259502-rgteam-922"],"source":"https://www.basketligaen.dk/api/sports-v2/athletes/by-team-uuid/hip2m60a45","team":"Horsens IC","preferredId":"denmark-rg259502-rgteam-922"},
 {"officialId":"1904131","name":"Rasmus Uldall Blæsild","ids":["denmark-official-1904131","denmark-rg203903"],"source":"https://www.basketligaen.dk/api/gameday/boxscore/pqwuz064r7","team":"Gladsaxe Basketball Klub","preferredId":"denmark-rg203903"},
 {"officialId":"2793860","name":"Nicolai Schwartz","ids":["denmark-official-2793860","denmark-rg270152"],"source":"https://www.basketligaen.dk/api/sports-v2/athletes/by-team-uuid/nuzzapynfd","team":"Gladsaxe Basketball Klub","preferredId":"denmark-rg270152"},
 {"officialId":"2768764","name":"Alejandro Moreno","ids":["denmark-official-2768764","denmark-rg179125"],"source":"https://www.basketligaen.dk/api/sports-v2/athletes/by-team-uuid/nuzzapynfd","team":"Gladsaxe Basketball Klub","preferredId":"denmark-rg179125"},
 {"officialId":"2792605","name":"Andreas Iversen","ids":["denmark-official-2792605","denmark-rg269282"],"source":"https://www.basketligaen.dk/api/sports-v2/athletes/by-team-uuid/nuzzapynfd","team":"Gladsaxe Basketball Klub","preferredId":"denmark-rg269282"},
 {"officialId":"2769953","name":"Jacob Seier Ulrich","ids":["denmark-official-2769953","denmark-rg264073"],"source":"https://www.basketligaen.dk/api/sports-v2/athletes/by-team-uuid/nuzzapynfd","team":"Gladsaxe Basketball Klub","preferredId":"denmark-rg264073"},
 {"officialId":"2793864","name":"Gustav Blauenfeldt","ids":["denmark-official-2793864","denmark-rg201227"],"source":"https://www.basketligaen.dk/api/sports-v2/athletes/by-team-uuid/nuzzapynfd","team":"Gladsaxe Basketball Klub","preferredId":"denmark-rg201227"},
 {"officialId":"2793866","name":"Karl Emil Altmann","ids":["denmark-official-2793866","denmark-rg270151"],"source":"https://www.basketligaen.dk/api/sports-v2/athletes/by-team-uuid/nuzzapynfd","team":"Gladsaxe Basketball Klub","preferredId":"denmark-rg270151"},
 {"officialId":"873110","name":"Karl Boje Formann","ids":["denmark-official-873110","denmark-rg76043"],"source":"https://www.basketligaen.dk/api/sports-v2/athletes/by-team-uuid/ozojzoejir","team":"Værløse Blue Hawks","preferredId":"denmark-rg76043"},
 {"officialId":"1897721","name":"Noah Baker","ids":["denmark-official-1897721","denmark-rg222528-rgteam-916"],"source":"https://www.basketligaen.dk/api/sports-v2/athletes/by-team-uuid/ozojzoejir","team":"Værløse Blue Hawks","preferredId":"denmark-rg222528-rgteam-916"},
 {"officialId":"1897722","name":"Hannibal Offenberg","ids":["denmark-official-1897722","denmark-rg203588-rgteam-916"],"source":"https://www.basketligaen.dk/api/sports-v2/athletes/by-team-uuid/ozojzoejir","team":"Værløse Blue Hawks","preferredId":"denmark-rg203588-rgteam-916"},
 {"officialId":"2098172","name":"Willas Møller","ids":["denmark-official-2098172","denmark-rg201730-rgteam-916"],"source":"https://www.basketligaen.dk/api/sports-v2/athletes/by-team-uuid/ozojzoejir","team":"Værløse Blue Hawks","preferredId":"denmark-rg201730-rgteam-916"},
 {"officialId":"1572394","name":"Magnus Høj Madsen","ids":["denmark-official-1572394","denmark-rg152255-rgteam-922"],"source":"https://www.basketligaen.dk/api/sports-v2/athletes/by-team-uuid/ozojzoejir","team":"Værløse Blue Hawks","preferredId":"denmark-rg152255-rgteam-922"},
 {"officialId":"916387","name":"Mikkel Hauge","ids":["denmark-official-916387","denmark-rg94795"],"source":"https://www.basketligaen.dk/api/sports-v2/athletes/by-team-uuid/ozojzoejir","team":"Værløse Blue Hawks","preferredId":"denmark-rg94795"},
 {"officialId":"1792003","name":"Thomas James Brodie","ids":["denmark-official-1792003","denmark-rg193357-rgteam-916"],"source":"https://www.basketligaen.dk/api/sports-v2/athletes/by-team-uuid/ozojzoejir","team":"Værløse Blue Hawks","preferredId":"denmark-rg193357-rgteam-916"},
 {"officialId":"1123362","name":"Gustav Rønneholt Johansen","ids":["denmark-official-1123362","denmark-rg139005-rgteam-1239"],"source":"https://www.basketligaen.dk/api/sports-v2/athletes/by-team-uuid/ozojzoejir","team":"Værløse Blue Hawks","preferredId":"denmark-rg139005-rgteam-1239"},
 {"officialId":"879045","name":"Silas Bøje Ilkjær","ids":["denmark-official-879045","denmark-rg141728-rgteam-916"],"source":"https://www.basketligaen.dk/api/sports-v2/athletes/by-team-uuid/ozojzoejir","team":"Værløse Blue Hawks","preferredId":"denmark-rg141728-rgteam-916"},
 {"officialId":"1882807","name":"Magnus Donsrud","ids":["denmark-official-1882807","denmark-rg201228-rgteam-916"],"source":"https://www.basketligaen.dk/api/sports-v2/athletes/by-team-uuid/ozojzoejir","team":"Værløse Blue Hawks","preferredId":"denmark-rg201228-rgteam-916"},
 {"officialId":"1676327","name":"Peter Bachmann Mens","ids":["denmark-official-1676327","denmark-rg184588-rgteam-916"],"source":"https://www.basketligaen.dk/api/sports-v2/athletes/by-team-uuid/ozojzoejir","team":"Værløse Blue Hawks","preferredId":"denmark-rg184588-rgteam-916"},
 {"officialId":"2791103","name":"Ziggy Ray Poczkaj","ids":["denmark-official-2791103","denmark-rg201718"],"source":"https://www.basketligaen.dk/api/sports-v2/athletes/by-team-uuid/ka7lusvmtn","team":"BC Copenhagen","preferredId":"denmark-rg201718"},
 {"officialId":"1674122","name":"Andrew Ramírez","ids":["denmark-official-1674122","denmark-rg76333-rgteam-921"],"source":"https://www.basketligaen.dk/api/sports-v2/athletes/by-team-uuid/ka7lusvmtn","team":"BC Copenhagen","preferredId":"denmark-rg76333-rgteam-921"},
 {"officialId":"2787440","name":"Achilles Strandvik","ids":["denmark-official-2787440","denmark-rg251164"],"source":"https://www.basketligaen.dk/api/sports-v2/athletes/by-team-uuid/ka7lusvmtn","team":"BC Copenhagen","preferredId":"denmark-rg251164"},
 {"officialId":"658934","name":"Martin Frederik Poulsen","ids":["denmark-official-658934","denmark-rg76046-rgteam-921"],"source":"https://www.basketligaen.dk/api/gameday/boxscore/jw538viw0g","team":"BC Copenhagen","preferredId":"denmark-rg76046-rgteam-921"},
 {"officialId":"289169","name":"Oliver William Strøh","ids":["denmark-official-289169","denmark-rg64010"],"source":"https://www.basketligaen.dk/api/gameday/boxscore/jw538viw0g","team":"BC Copenhagen","preferredId":"denmark-rg64010"},
 {"officialId":"2485317","name":"Emil Grosse","ids":["denmark-official-2485317","denmark-rg189905-rgteam-921"],"source":"https://www.basketligaen.dk/api/sports-v2/athletes/by-team-uuid/ka7lusvmtn","team":"BC Copenhagen","preferredId":"denmark-rg189905-rgteam-921"},
 {"officialId":"2405516","name":"Anton Lund Bertelsen","ids":["denmark-official-2405516","denmark-rg201721-rgteam-921"],"source":"https://www.basketligaen.dk/api/sports-v2/athletes/by-team-uuid/ka7lusvmtn","team":"BC Copenhagen","preferredId":"denmark-rg201721-rgteam-921"},
 {"officialId":"289150","name":"David Nørby Knudsen","ids":["denmark-official-289150","denmark-rg27802-rgteam-921"],"source":"https://www.basketligaen.dk/api/sports-v2/athletes/by-team-uuid/ka7lusvmtn","team":"BC Copenhagen","preferredId":"denmark-rg27802-rgteam-921"},
 {"officialId":"2502033","name":"Cauan Faber","ids":["denmark-official-2502033","denmark-rg252703-rgteam-917"],"source":"https://www.basketligaen.dk/api/sports-v2/athletes/by-team-uuid/kgejfzwwbd","team":"BMS Herlev","preferredId":"denmark-rg252703-rgteam-917"},
 {"officialId":"2467880","name":"Jonas Holm","ids":["denmark-official-2467880","denmark-rg251569-rgteam-917","denmark-rg269277"],"source":"https://www.basketligaen.dk/api/sports-v2/athletes/by-team-uuid/kgejfzwwbd","team":"BMS Herlev","preferredId":"denmark-rg251569-rgteam-917"},
 {"officialId":"2079452","name":"Kalle Lynggaard Dyrholm","ids":["denmark-official-2079452","denmark-rg218592-rgteam-913"],"source":"https://www.basketligaen.dk/api/sports-v2/athletes/by-team-uuid/kgejfzwwbd","team":"BMS Herlev","preferredId":"denmark-rg218592-rgteam-913"},
 {"officialId":"2793109","name":"Ayub Said","ids":["denmark-official-2793109","denmark-rg269313"],"source":"https://www.basketligaen.dk/api/sports-v2/athletes/by-team-uuid/kgejfzwwbd","team":"BMS Herlev","preferredId":"denmark-rg269313"},
 {"officialId":"2274032","name":"Elias Martin Nørgaard","ids":["denmark-official-2274032","denmark-rg218593-rgteam-921"],"source":"https://www.basketligaen.dk/api/sports-v2/athletes/by-team-uuid/kgejfzwwbd","team":"BMS Herlev","preferredId":"denmark-rg218593-rgteam-921"},
 {"officialId":"2297412","name":"Clement Hylleborg","ids":["denmark-official-2297412","denmark-rg238331-rgteam-917"],"source":"https://www.basketligaen.dk/api/sports-v2/athletes/by-team-uuid/kgejfzwwbd","team":"BMS Herlev","preferredId":"denmark-rg238331-rgteam-917"},
 {"officialId":"2793861","name":"Villas el Mousti","ids":["denmark-official-2793861","denmark-rg270153"],"source":"https://www.basketligaen.dk/api/sports-v2/athletes/by-team-uuid/nuzzapynfd","team":"Gladsaxe Basketball Klub","preferredId":"denmark-rg270153"},
 {"officialId":"1687029","name":"Filip Ates","ids":["denmark-official-1687029","denmark-rg184577-rgteam-914"],"source":"https://www.basketligaen.dk/api/sports-v2/athletes/by-team-uuid/ktcu9aaala","team":"Bakken Bears Aarhus","preferredId":"denmark-rg184577-rgteam-914"},
 {"officialId":"172234","name":"Oscar Teglgaard Jørgensen","ids":["denmark-official-172234","denmark-rg97371-rgteam-914","denmark-rg84996"],"source":"https://www.basketligaen.dk/api/gameday/boxscore/rtcynhhkmv","team":"Bakken Bears Aarhus","preferredId":"denmark-rg97371-rgteam-914"},
 {"officialId":"1893106","name":"Ian Rogers Dubose","ids":["denmark-official-1893106","denmark-rg122268-rgteam-914"],"source":"https://www.basketligaen.dk/api/gameday/boxscore/rtcynhhkmv","team":"Bakken Bears Aarhus","preferredId":"denmark-rg122268-rgteam-914"},
 {"officialId":"172165","name":"Sylvester Berg Pedersen","ids":["denmark-official-172165","denmark-rg77663-rgteam-914"],"source":"https://www.basketligaen.dk/api/gameday/boxscore/rtcynhhkmv","team":"Bakken Bears Aarhus","preferredId":"denmark-rg77663-rgteam-914"},
 {"officialId":"1123363","name":"Mads Bro Hansen","ids":["denmark-official-1123363","denmark-rg139272-rgteam-1993"],"source":"https://www.basketligaen.dk/api/sports-v2/athletes/by-team-uuid/hip2m60a45","team":"Horsens IC","preferredId":"denmark-rg139272-rgteam-1993"},
 {"officialId":"2790484","name":"Jacobi Wright","ids":["denmark-official-2790484","denmark-rg151778"],"source":"https://www.basketligaen.dk/api/sports-v2/athletes/by-team-uuid/iutrlqp3ef","team":"Team FOG Næstved","preferredId":"bosnia-rg151778-rgteam-1275"},
 {"officialId":"2782334","name":"Julian Larry","ids":["denmark-official-2782334","denmark-rg135417"],"source":"https://www.basketligaen.dk/api/sports-v2/athletes/by-team-uuid/iutrlqp3ef","team":"Team FOG Næstved","preferredId":"denmark-rg135417"},
 {"officialId":"1686919","name":"Lau Christoffersen","ids":["denmark-official-1686919","denmark-rg184578-rgteam-917"],"source":"https://www.basketligaen.dk/api/sports-v2/athletes/by-team-uuid/iutrlqp3ef","team":"Team FOG Næstved","preferredId":"denmark-rg184578-rgteam-917"},
 {"officialId":"2780150","name":"Roger McFarlane","ids":["denmark-official-2780150","denmark-rg135273"],"source":"https://www.basketligaen.dk/api/sports-v2/athletes/by-team-uuid/iutrlqp3ef","team":"Team FOG Næstved","preferredId":"denmark-rg135273"},
 {"officialId":"2798970","name":"Adam Borge","ids":["denmark-official-2798970","denmark-rg270149"],"source":"https://www.basketligaen.dk/api/sports-v2/athletes/by-team-uuid/iutrlqp3ef","team":"Team FOG Næstved","preferredId":"denmark-rg270149"},
 {"officialId":"2472375","name":"Pip Ajayi","ids":["denmark-official-2472375","denmark-rg182568-rgteam-919"],"source":"https://www.basketligaen.dk/api/sports-v2/athletes/by-team-uuid/iutrlqp3ef","team":"Team FOG Næstved","preferredId":"denmark-rg182568-rgteam-919"},
 {"officialId":"2788648","name":"Aboubacar Traore","ids":["denmark-official-2788648","denmark-rg154329"],"source":"https://www.basketligaen.dk/api/sports-v2/athletes/by-team-uuid/iutrlqp3ef","team":"Team FOG Næstved","preferredId":"denmark-rg154329"},
 {"officialId":"2798971","name":"Emil Sagittarius","ids":["denmark-official-2798971","denmark-rg270150"],"source":"https://www.basketligaen.dk/api/sports-v2/athletes/by-team-uuid/iutrlqp3ef","team":"Team FOG Næstved","preferredId":"denmark-rg270150"},
 {"officialId":"1902771","name":"Maxim Shinkarev","ids":["denmark-official-1902771","denmark-rg203908-rgteam-2527"],"source":"https://www.basketligaen.dk/api/sports-v2/athletes/by-team-uuid/rfo82vr830","team":"Holbæk-Stenhus","preferredId":"denmark-rg203908-rgteam-2527"},
 {"officialId":"2784862","name":"Tyree Campbell","ids":["denmark-official-2784862","denmark-rg133019"],"source":"https://www.basketligaen.dk/api/sports-v2/athletes/by-team-uuid/kgmhwo9l5d","team":"Svendborg Rabbits","preferredId":"denmark-rg133019"},
 {"officialId":"2075354","name":"Silas Braikia","ids":["denmark-official-2075354","denmark-rg219491-rgteam-917"],"source":"https://www.basketligaen.dk/api/sports-v2/athletes/by-team-uuid/kgejfzwwbd","team":"BMS Herlev","preferredId":"denmark-rg219491-rgteam-917"},
 {"officialId":"2776164","name":"Chris Holley","ids":["denmark-official-2776164","denmark-rg183786"],"source":"https://www.basketligaen.dk/api/sports-v2/athletes/by-team-uuid/wv1lcxg0u2","team":"BK Vejen","preferredId":"denmark-rg183786"},
 {"officialId":"2483730","name":"Oscar Weiergang","ids":["denmark-official-2483730","denmark-rg269314"],"source":"https://www.basketligaen.dk/api/sports-v2/athletes/by-team-uuid/wv1lcxg0u2","team":"BK Vejen","preferredId":"denmark-rg269314"},
 {"officialId":"2510817","name":"Aske Klausen","ids":["denmark-official-2510817","denmark-rg253711-rgteam-2757"],"source":"https://www.basketligaen.dk/api/sports-v2/athletes/by-team-uuid/wv1lcxg0u2","team":"BK Vejen","preferredId":"denmark-rg253711-rgteam-2757"},
 {"officialId":"2325695","name":"Jens Hjorth Klostergaard","ids":["denmark-official-2325695","denmark-rg240230"],"source":"https://www.basketligaen.dk/api/gameday/boxscore/q6lz9gmnsi","team":"BK Vejen","preferredId":"denmark-rg240230"},
 {"officialId":"2788652","name":"Day Juan Davontay Waters","ids":["denmark-official-2788652","denmark-rg199069"],"source":"https://www.basketligaen.dk/api/gameday/boxscore/beom0w7lc1","team":"BK Vejen","preferredId":"denmark-rg199069"},
 {"officialId":"2798309","name":"Zion Oluwatodimu Obanla","ids":["denmark-official-2798309","denmark-rg193189"],"source":"https://www.basketligaen.dk/api/gameday/boxscore/beom0w7lc1","team":"BK Vejen","preferredId":"denmark-rg193189"},
 {"officialId":"2471099","name":"Philip Rytter Rosendahl","ids":["denmark-official-2471099","denmark-rg251546-rgteam-2757"],"source":"https://www.basketligaen.dk/api/gameday/boxscore/q6lz9gmnsi","team":"BK Vejen","preferredId":"denmark-rg251546-rgteam-2757"},
 {"officialId":"2686041","name":"Johannes Theilgaard Botfeldt","ids":["denmark-official-2686041","denmark-rg260608-rgteam-1993"],"source":"https://www.basketligaen.dk/api/sports-v2/athletes/by-team-uuid/swr1d65lew","team":"Bears Academy","preferredId":"denmark-rg260608-rgteam-1993"},
 {"officialId":"2700865","name":"Aske Saugstrup","ids":["denmark-official-2700865","denmark-rg263246-rgteam-1993"],"source":"https://www.basketligaen.dk/api/sports-v2/athletes/by-team-uuid/swr1d65lew","team":"Bears Academy","preferredId":"denmark-rg263246-rgteam-1993"},
 {"officialId":"2114906","name":"Oskar Fossum Skaaning","ids":["denmark-official-2114906","denmark-rg221766-rgteam-1993"],"source":"https://www.basketligaen.dk/api/sports-v2/athletes/by-team-uuid/swr1d65lew","team":"Bears Academy","preferredId":"denmark-rg221766-rgteam-1993"},
 {"officialId":"2532287","name":"Theodor Kirkegaard Kattenhøj","ids":["denmark-official-2532287","denmark-rg253753-rgteam-1993"],"source":"https://www.basketligaen.dk/api/sports-v2/athletes/by-team-uuid/swr1d65lew","team":"Bears Academy","preferredId":"denmark-rg253753-rgteam-1993"},
 {"officialId":"2486701","name":"William Bloch","ids":["denmark-official-2486701","denmark-rg205151-rgteam-1993"],"source":"https://www.basketligaen.dk/api/sports-v2/athletes/by-team-uuid/swr1d65lew","team":"Bears Academy","preferredId":"denmark-rg205151-rgteam-1993"},
 {"officialId":"2546953","name":"Jerome Aboagye Ulrich","ids":["denmark-official-2546953","denmark-rg254627-rgteam-1993"],"source":"https://www.basketligaen.dk/api/gameday/boxscore/fxfvaszseh","team":"Bears Academy","preferredId":"denmark-rg254627-rgteam-1993"},
 {"officialId":"1566516","name":"Holger Saugstrup Rasmussen","ids":["denmark-official-1566516","denmark-rg151878-rgteam-1993"],"source":"https://www.basketligaen.dk/api/gameday/boxscore/fxfvaszseh","team":"Bears Academy","preferredId":"denmark-rg151878-rgteam-1993"},
 {"officialId":"2114905","name":"Frederik Arndal Lauritzen","ids":["denmark-official-2114905","denmark-rg201728-rgteam-1993"],"source":"https://www.basketligaen.dk/api/sports-v2/athletes/by-team-uuid/swr1d65lew","team":"Bears Academy","preferredId":"denmark-rg201728-rgteam-1993"},
 {"officialId":"2793862","name":"Yacqub Dirir","ids":["denmark-official-2793862","denmark-rg270154"],"source":"https://www.basketligaen.dk/api/sports-v2/athletes/by-team-uuid/nuzzapynfd","team":"Gladsaxe Basketball Klub","preferredId":"denmark-rg270154"},
 {"officialId":"2793863","name":"Alexander Hauksson","ids":["denmark-official-2793863","denmark-rg270155"],"source":"https://www.basketligaen.dk/api/sports-v2/athletes/by-team-uuid/nuzzapynfd","team":"Gladsaxe Basketball Klub","preferredId":"denmark-rg270155"},
 {"officialId":"2288768","name":"Valdemar Frilund","ids":["denmark-official-2288768","denmark-rg237134-rgteam-913"],"source":"https://www.basketligaen.dk/api/sports-v2/athletes/by-team-uuid/wv1lcxg0u2","team":"BK Vejen","preferredId":"denmark-rg237134-rgteam-913"},
 {"officialId":"2576505","name":"Aske Oey Meinert Baaré","ids":["denmark-official-2576505","denmark-rg256253-rgteam-1993"],"source":"https://www.basketligaen.dk/api/sports-v2/athletes/by-team-uuid/swr1d65lew","team":"Bears Academy","preferredId":"denmark-rg256253-rgteam-1993"},
 {"officialId":"2610081","name":"Frederik Fruelund","ids":["denmark-official-2610081","denmark-rg251161-rgteam-1993"],"source":"https://www.basketligaen.dk/api/sports-v2/athletes/by-team-uuid/swr1d65lew","team":"Bears Academy","preferredId":"denmark-rg251161-rgteam-1993"},
 {"officialId":"2487482","name":"Abdulahi Jama","ids":["denmark-official-2487482","denmark-rg269278"],"source":"https://www.basketligaen.dk/api/gameday/boxscore/vdbiwbduje","team":"Horsens IC","preferredId":"denmark-rg269278"},
 {"officialId":"1914798","name":"William Dalsdorf","ids":["denmark-official-1914798","denmark-rg210211-rgteam-916"],"source":"https://www.basketligaen.dk/api/sports-v2/athletes/by-team-uuid/ozojzoejir","team":"Værløse Blue Hawks","preferredId":"denmark-rg210211-rgteam-916"},
 {"officialId":"1902764","name":"Lukas Meyer Christensen","ids":["denmark-official-1902764","denmark-rg201722-rgteam-919"],"source":"https://www.basketligaen.dk/api/sports-v2/athletes/by-team-uuid/swr1d65lew","team":"Bears Academy","preferredId":"denmark-rg201722-rgteam-919"},
 {"officialId":"2583238","name":"Kristoffer Orvad Barming","ids":["denmark-official-2583238","denmark-rg219498-rgteam-916"],"source":"https://www.basketligaen.dk/api/sports-v2/athletes/by-team-uuid/ozojzoejir","team":"Værløse Blue Hawks","preferredId":"denmark-rg219498-rgteam-916"},
 {"officialId":"2078822","name":"Edward Suinat","ids":["denmark-official-2078822","denmark-rg220563-rgteam-916"],"source":"https://www.basketligaen.dk/api/sports-v2/athletes/by-team-uuid/ozojzoejir","team":"Værløse Blue Hawks","preferredId":"denmark-rg220563-rgteam-916"},
 {"officialId":"2798972","name":"Laust Kværnø","ids":["denmark-official-2798972","denmark-rg270148"],"source":"https://www.basketligaen.dk/api/sports-v2/athletes/by-team-uuid/iutrlqp3ef","team":"Team FOG Næstved","preferredId":"denmark-rg270148"},
 {"officialId":"1878559","name":"Silas Oriane","ids":["denmark-official-1878559","denmark-rg203589"],"source":"https://www.basketligaen.dk/api/sports-v2/athletes/by-team-uuid/kgmhwo9l5d","team":"Svendborg Rabbits","preferredId":"denmark-rg203589"},
 {"officialId":"1902773","name":"Niklas Berger Petersen","ids":["denmark-official-1902773","denmark-rg223461-rgteam-917"],"source":"https://www.basketligaen.dk/api/sports-v2/athletes/by-team-uuid/kgejfzwwbd","team":"BMS Herlev","preferredId":"denmark-rg223461-rgteam-917"}
];
const denmarkAliasIds=new Map(denmarkAliases.flatMap(person=>person.ids.map(id=>[id,person])));
// Preserve the existing complete profile as the default note/edit identity.
// Explicit user merges still take precedence in gid().
function preferredId(ids){const matches=new Set(ids.map(id=>denmarkAliasIds.get(id)).filter(Boolean));if(matches.size!==1)return '';const person=[...matches][0];return ids.includes(person.preferredId)?person.preferredId:person.ids.slice(1).find(id=>ids.includes(id))||'';}
const denmarkOfficialIds=new Map(denmarkAliases.map(person=>[person.officialId,person]));
function danishAlias(player){return denmarkAliasIds.get(player?.id)||(/^dragons-den-/.test(player?.league||player?.id||'')?denmarkOfficialIds.get(String(player.rosterPlayerId||player.nordicPlayerId||'')):null);}
const rosterAliasIds=new Map(rosterAliases.flatMap(person=>person.ids.map(id=>[id,person])));
const fibaId=value=>String(typeof value==='string'?value.match(/^(?:fiba-(?:stat-)?(?:bcl|fec)|bclq(?:-stat)?)-(\d+)$/)?.[1]||'':value?.fibaId||value?.fibaPlayerId||value?._officialFIBA?.personId||fibaId(value?.id||''));
const distinctFiba=new Map(distinctPeople.flatMap(p=>p.ids.map(fibaId).filter(Boolean).map(id=>[id,p])));
function personKey(value){const fid=fibaId(value);const alias=rosterAliasIds.get(typeof value==='string'?value:value?.id);return distinctIds.get(typeof value==='string'?value:value?.id)?.key||distinctFiba.get(fid)?.key||value?._identityPersonKey||(alias?'fiba-person-'+alias.fibaId:fid?'fiba-person-'+fid:'');}
function separated(a,b){const A=personKey(a),B=personKey(b);return !!(A&&B&&A!==B);}
// Reviewed provider IDs join the domestic/full-name and BCL/nickname records.
// Never infer an alias from a matching surname. Keep every record ID for notes.
function link(uni,raw){
 for(const person of [...rosterAliases,...denmarkAliases])for(const id of person.ids.slice(1))uni(person.ids[0],id);
 for(const person of distinctPeople.filter(p=>p.linkAliases))for(const id of person.ids.slice(1))uni(person.ids[0],id);
 const rows=(raw?.leagues||[]).flatMap(l=>l.players||[]),byFiba=new Map(),byBio=new Map();
 // A later daily import can have a new local statistics ID. Its Danish league
 // person ID stays stable, including separate club stints and future seasons.
 for(const row of rows){const alias=danishAlias(row);if(alias)uni(alias.ids[0],row.id);}
 const name=s=>String(s||'').replace(/[\u0110\u0111]/g,'d').normalize('NFD').replace(/[\u0300-\u036f]/g,'').toLowerCase().replace(/[^a-z0-9]+/g,' ').trim().replace(/\s+(jr|sr|ii|iii|iv)$/,'');
 const birth=p=>/^\d{4}-\d{2}-\d{2}$/.test(p.birthDate||p.dob||'')?p.birthDate||p.dob:'';
 for(const p of rows){const fid=fibaId(p);if(fid){if(!byFiba.has(fid))byFiba.set(fid,[]);byFiba.get(fid).push(p);}const date=birth(p);if(date){const key=name(p.name)+'|'+date;if(!byBio.has(key))byBio.set(key,[]);byBio.get(key).push(p);}}
 for(const group of byFiba.values()){
  if(new Set(group.map(p=>p.born).filter(Boolean)).size>1||new Set(group.map(birth).filter(Boolean)).size>1)continue;
  for(const p of group.slice(1))uni(group[0].id,p.id);
  for(const official of group){const date=birth(official);if(!date)continue;for(const other of byBio.get(name(official.name)+'|'+date)||[]){if(other.height&&official.height&&Math.abs(other.height-official.height)>7)continue;uni(official.id,other.id);}}
 }
}
function correctDistinct(raw){for(const L of raw?.leagues||[])for(const p of L.players||[]){const known=distinctIds.get(p.id);if(!known)continue;p.born=Number(known.birthDate.slice(0,4));p.birthDate=known.birthDate;p.dob=known.birthDate;p._identityPersonKey=known.key;p._identityBioSource=known.source;p._strictIdentity=true;
 if(known.name)p.name=known.name;
 const official=known.key==='marcus-foster-2002'?root.EUROSCOUT_BBL_ROSTERS?.roster?.find(r=>r.id==='2004437'):null;if(official?.img)p.img=official.img;
 // Repair only the imported size inherited from the other Foster, retaining
 // separately entered height measurements and every source statistic/note.
 if(known.key==='marcus-foster-2002'&&Number(p.height)===191)p.height=known.height;
 if(p._orig){p._orig.born=p.born;p._orig.birthDate=p.birthDate;if(known.name)p._orig.name=known.name;if(known.key==='marcus-foster-2002'&&Number(p._orig.height)===191)p._orig.height=known.height;}
 if(p.linkedEuroScoutId&&separated(p,p.linkedEuroScoutId))delete p.linkedEuroScoutId;
}return raw;}
const people=[
 {nbaId:'1642045',name:'Devon Higgs',birthDate:'2000-02-10',source:'https://gleague.nba.com/player/1642045/devon-higgs'},
 {nbaId:'1630777',name:'Jeremiah Tilmon',birthDate:'1998-11-25',source:'https://gleague.nba.com/player/1630777/jeremiah-tilmon'},
 {nbaId:'1642465',name:'Tylor Perry',birthDate:'2001-01-17',source:'https://gleague.nba.com/player/1642465/tylor-perry'},
 {nbaId:'1629599',name:'Amir Coffey',birthDate:'1997-06-17',source:'https://www.nba.com/player/1629599/amir-coffey'},
 {nbaId:'1631210',name:'Jacob Toppin',birthDate:'2000-05-08',source:'https://www.nba.com/player/1631210/bio'}
];
const byId=new Map(people.map(p=>[p.nbaId,p])),fold=s=>String(s||'').normalize('NFD').replace(/[\u0300-\u036f]/g,'').toLowerCase().replace(/[^a-z0-9]+/g,' ').trim();
function apply(raw){correctDistinct(raw);for(const L of raw?.leagues||[])for(const p of L.players||[]){const alias=rosterAliasIds.get(p.id);if(alias&&/^(?:slovakia-official-|dragons-svk-)/.test(p.id)){p.name=alias.name;if(p._orig)p._orig.name=alias.name;}}for(const L of raw?.leagues||[])for(const p of L.players||[]){const id=String(p._nbaId||(['nba','gleague'].includes(p.league)?p.code:'')||''),known=byId.get(id);if(!known||fold(p.name)!==fold(known.name))continue;const year=Number(known.birthDate.slice(0,4)),old=String(p.born||'').match(/^(?:19|20)\d{2}$/);if(old&&Number(old[0])!==year||p.birthDate&&p.birthDate!==known.birthDate)continue;if(!old)p.born=year;if(!p.birthDate)p.birthDate=known.birthDate;p._identityBioSource=known.source;p._identityBioChecked='2026-10-08';}return raw;}
// Read-only identity evidence for matching. Do not backfill imported rows here:
// identity changes must pass through the reversible merge batch and its notes backup.
const verified=[
 {realgmId:'22778',name:'Isiah Umipig',birthDate:'1992-03-25'},
 {realgmId:'138860',name:'Kameron Hobbs',birthDate:'2002-06-30'},
 {realgmId:'149031',name:'Daylen Williams',birthDate:'2001-04-09'},
 {realgmId:'132237',name:'Jack Hemphill',birthDate:'1999-05-15'},
 {realgmId:'235010',name:'Sam Maillet',birthDate:'2001-08-16'},
 {realgmId:'142041',name:'Grant Singleton',birthDate:'2000-08-01'},
 {realgmId:'153125',name:'Mayuom Buom',birthDate:'2001-10-07'},
 {realgmId:'120144',name:'Amin Adamu',birthDate:'1997-10-03',ids:['eurocup-014096'],sources:['https://www.fiba.basketball/en/players/236706-amin-adamu','https://basketball.realgm.com/player/Amin-Adamu/Summary/120144']},
 {realgmId:'188444',name:'Vatangoe Donzo',birthDate:'2000-01-28',ids:['bul-0170'],sources:['https://basketball.realgm.com/player/Vatangoe-Donzo/Summary/188444']},
 {realgmId:'85951',name:'Curtis Jones',birthDate:'1997-01-28'},
 {realgmId:'128754',name:'Jordan Harris',birthDate:'1999-07-22'},
 {realgmId:'208130',name:'Bojan Stojanovski',birthDate:'2004-10-13'},
 {nbaId:'1642938',name:'Curtis Jones',birthDate:'2001-10-04',source:'https://www.nba.com/stats/player/1642938/traditional'}
].map(p=>({...p,checked:'2026-10-11',source:p.source||'https://basketball.realgm.com/player/'+p.name.replace(/ /g,'-')+'/Summary/'+p.realgmId}));
const rgId=p=>String(p.realgmId||p.realGMId||[p.profile_url,p._rgm].filter(Boolean).join('\n').match(/\/(?:Summary|GameLogs|NBA)\/(\d+)/i)?.[1]||'');
const verifiedRgm=new Map(verified.filter(p=>p.realgmId).map(p=>[p.realgmId,p])),verifiedNba=new Map([...people,...verified].filter(p=>p.nbaId).map(p=>[p.nbaId,p])),verifiedRows=new Map(verified.flatMap(p=>(p.ids||[]).map(id=>[id,p])));
const months={Jan:'01',Feb:'02',Mar:'03',Apr:'04',May:'05',Jun:'06',Jul:'07',Aug:'08',Sep:'09',Oct:'10',Nov:'11',Dec:'12'};
function isoBirth(value){if(/^\d{4}-\d{2}-\d{2}$/.test(value||''))return value;const m=String(value||'').match(/^([A-Z][a-z]{2}) (\d{1,2}), ((?:19|20)\d{2})$/);return m&&months[m[1]]?m[3]+'-'+months[m[1]]+'-'+m[2].padStart(2,'0'):'';}
let representation=null,representationRows=new Map();
function resolve(p){
 if(!p)return null;
 const records=root.EUROSCOUT_REALGM_REPRESENTATION?.records;
 if(records!==representation){representation=records;representationRows=new Map();for(const r of records||[]){if(r.identityConflict)continue;const dates=[...new Set((r.representatives||[]).map(x=>isoBirth(x.birth)).filter(Boolean))],urls=[...new Set(r.playerURLs||[])];if(dates.length!==1||urls.length!==1||Number(dates[0].slice(0,4))!==Number(r.born))continue;const id=rgId({profile_url:urls[0]});if(!id)continue;const evidence={name:r.name,names:r.names,birthDate:dates[0],realgmId:id,source:urls[0],checked:(r.representatives||[])[0]?.checked};for(const key of r.ids||[]){if(representationRows.has(key))representationRows.set(key,null);else representationRows.set(key,evidence);}}}
 const nbaId=String(p._nbaId||(['nba','gleague'].includes(p.league)?p.code:'')||'');
 const known=verifiedRows.get(p.id)||verifiedRgm.get(rgId(p))||verifiedNba.get(nbaId)||representationRows.get(p.id);
 if(!known||![known.name,...(known.names||[])].some(n=>fold(n)===fold(p.name)))return null;
 const year=Number(known.birthDate.slice(0,4)),date=p.birthDate||p.birthdate||p.birth_date||p.dob;
 if(p.born&&Number(p.born)!==year||date&&isoBirth(date)!==known.birthDate)return null;
 const existing=rgId(p);if(existing&&known.realgmId&&existing!==known.realgmId)return null;
 return known;
}
// Exact fingerprints of the seven Filipovic import lines observed on aba-5708.
// The private source text must stay outside this public identity file.
const filipovicImport={
 nOff:new Set(['2ed65d97e64c3328','5b7b1b2ace25dd8a','45d4d9ec6e83376d','f399ecd94232cc0a','85f3844c0ef2f5a3']),
 nDef:new Set(['362fcd956a31e17c','60cee9d85bd8f6c3'])
};
function noteFingerprint(text){
 let hash=0xcbf29ce484222325n;
 for(const char of text)hash=BigInt.asUintN(64,(hash^BigInt(char.codePointAt(0)))*0x100000001b3n);
 return hash.toString(16);
}
function displayName(player, name){
 if(personKey(player)==='stefan-todorovic-2002'&&fold(name)==='todorovic stefan')return 'Stefan Todorovi\u0107';
 return name;
}
function reviewReport(player, report){
 const parse=root.ESRecordMerge?.notes;
 if(personKey(player)!=='stefan-todorovic-2002'||!parse)return report;
 let reviewed=report;
 for(const [field,imported] of Object.entries(filipovicImport)){
  const original=parse(report[field]);
  const kept=original.filter(line=>!imported.has(noteFingerprint(line)));
  if(kept.length===original.length)continue;
  if(reviewed===report)reviewed={...report};
  if(kept.length)reviewed[field]=kept.map(line=>'\u2022 '+line).join('\n');
  else delete reviewed[field];
 }
 return reviewed;
}
root.EuroScoutIdentityBio={apply,people,resolve,verified,personKey,separated,correctDistinct,displayName,reviewReport,link,rosterAliases,denmarkAliases,preferredId};
})(window);
