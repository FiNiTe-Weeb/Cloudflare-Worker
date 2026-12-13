import {appendPromiseArr} from "util.js";
/**
 * NOTES:
 * limit only prevents loading next page here lol
 */
export default{
    pageLoader(afterPage=0,pageLength=100,limit=5000){
        let url="https://api.aredl.net/v2/api/aredl/leaderboard";
        console.log("loading page "+(afterPage+1));
        let thisRef=this;
        let fetchPromise=new Promise(function(res,rej){//todo: handle error idk
            fetch(url+"?per_page="+pageLength+"&page="+(afterPage+1)).then(function(resp){
                if(!resp.ok){
                    return Promise.reject(resp);
                }
                return resp.json();
            }).then(function(respObj){
                let actualPagelength=respObj.per_page;
                let thisPageIsNotLastPageOfPeopleWithPoints=respObj.data.length>=actualPagelength&&respObj.data[respObj.data.length-1].total_points>0&&respObj.pages>respObj.page;
                if(thisPageIsNotLastPageOfPeopleWithPoints&&limit>pageLength){//if we should keep going
                    //this is messy but basically join the data arrays while preserving the last page's fullList property
                    let appendArrPromise=new Promise(function(res){
                        thisRef.pageLoader(afterPage+1,actualPagelength,limit-actualPagelength).then(function(newArr){
                            res({
                                data:respObj.data.concat(newArr.data),
                                fullList:newArr.fullList
                            });
                        });
                    });
                    res(appendArrPromise);
                }else{//last page
                    res({
                        data:respObj.data,
                        fullList:!thisPageIsNotLastPageOfPeopleWithPoints
                    });
                }
            }).catch(rej);
        });
        return fetchPromise;
    }
}