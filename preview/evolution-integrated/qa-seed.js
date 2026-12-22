// QA path only. No real user data, no Supabase and no production storage.
if(SCIENCE_IS_PREVIEW && new URLSearchParams(location.search).get("seed")==="legacy5"&&!localStorage.getItem("rikaEvolutionQA:seeded-v1")){
 localStorage.setItem("rikaEvolutionQA:seeded-v1","1");
 localStorage.setItem(N,"引き継ぎ試験");localStorage.setItem(G,"中2");localStorage.setItem(P,"1");
 localStorage.setItem(scienceStorageKey("buddyHome:v1"),JSON.stringify({starter:"real",friends:["cat","real"],clothes:["basic","hoodie","suit"],outfit:"basic",props:["mat","ball"],prop:"mat",earned:["qa:1","qa:2","qa:3","qa:4","qa:5"],spent:2,diary:[],partOwned:["top:sea"]}));
}