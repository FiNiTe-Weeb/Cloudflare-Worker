import {appendPromiseArr} from "util.js";
/**
 * NOTES:
 * 1. leaderboard can be inaccurate when players have same score across page borders, same player may be shown a 2nd time instead of another player
 * 2. score/leaderboard cache will end when they hit 0 score, but only stops at loading next page, so u might see a few trailing 0 score-entries
 */
export default{
    pageLoader(afterPage=0,pageLength=100,limit=Infinity,list="ratedplus"){
        let url="https://pointercrate.com/api/v1/players/ranking/";
        console.log("loading page "+(afterPage+1));
        let thisRef=this;
        let fetchPromise=new Promise(function(res,rej){//todo: handle error idk
            fetch(url+"?limit="+Math.min(pageLength,limit)+"&after="+(afterPage*pageLength)+"&list="+list).then(function(resp){
                if(!resp.ok){
                    return Promise.reject(resp);
                }
                return resp.json();
            }).then(function(respObj){
                let thisPageIsNotLastPageOfPeopleWithPoints=respObj.length>=pageLength&&respObj[respObj.length-1].score>0;
                if(thisPageIsNotLastPageOfPeopleWithPoints&&limit>pageLength){//probably not last page
                    //this is messy but basically join the data arrays while preserving the last page's fullList property
                    let appendArrPromise=new Promise(function(res){
                        thisRef.pageLoader(afterPage+1,pageLength,limit-pageLength,list).then(function(newArr){
                            res({
                                data:respObj.concat(newArr.data),
                                fullList:newArr.fullList
                            });
                        });
                    });
                    res(appendArrPromise);
                }else{//last page
                    res({
                        data:respObj,
                        fullList:!thisPageIsNotLastPageOfPeopleWithPoints
                    });
                }
            }).catch(rej);
        });
        return fetchPromise;
    }
}