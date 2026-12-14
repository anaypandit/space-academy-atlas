// Eye, focus and vertical offset are in site-local coordinates, before rotation to north.
export const views={
 mesa: [
  {"title":"Campus entrance","eye":[-163,416,2.55],"target":[-163,220,2.55],"fov":64,"shift":0.514,"sun":75,"photo":2},
  {"title":"Tower promenade","eye":[-260,108,2.24],"target":[-267,12,3.4],"fov":65,"sun":29,"photo":3,"dusk":0.86},
  {"title":"Copper dome","eye":[-415,134,2.2],"target":[-414,8,12],"fov":74,"sun":62,"photo":4,"dusk":1},
  {"title":"Airfield panorama","eye":[-735,982,472],"target":[-50,-62,14],"fov":58,"sun":76,"photo":0}
 ],
 al: [
  {"title":"Orbit gallery","eye":[19.5,74,2.58],"target":[-3,1,10.93],"fov":65,"sun":62},
  {"title":"Sculpture pool","eye":[12,55,2.07],"target":[1,38,6.64],"fov":72,"sun":53},
  {"title":"Woodland campus","eye":[-263,306,176],"target":[0,0,1],"fov":68,"sun":102}
 ],
 tn: [
  {"title":"Workshop gardens","eye":[13,64,2.48],"target":[0,-12,8.34],"fov":71,"sun":-48},
  {"title":"Teaching sheds","eye":[-37,19,2.42],"target":[1,-16,8],"fov":74,"sun":-125},
  {"title":"Creek campus","eye":[210,286,184],"target":[1,0,2],"fov":73,"sun":124}
 ],
 grissom: [
  {"title":"Flight hall","eye":[-31,43,2.49],"target":[0,-22,9.27],"fov":74,"sun":125},
  {"title":"Study walk","eye":[111,27,2.19],"target":[110,-53,6.44],"fov":59,"sun":55},
  {"title":"Apron overview","eye":[-219,295,165],"target":[5,-8,4],"fov":68,"sun":87}
 ],
 leap: [
  {"title":"Innovation bridge","eye":[5,37,2.25],"target":[2,-16,10.71],"fov":76,"sun":122},
  {"title":"Reflecting court","eye":[7,-58,2.28],"target":[-5,-144,8.1],"fov":69,"sun":-44},
  {"title":"District buildings","eye":[272,213,151],"target":[5,-80,6],"fov":72,"sun":64}
 ],
 purdue: [
  {"title":"Brick quadrangle","eye":[-6,7,2.26],"target":[1,-77,12.87],"fov":66,"sun":-122},
  {"title":"Sundial court","eye":[22,79,2.2],"target":[-2,45,6.51],"fov":68,"sun":54},
  {"title":"Campus green","eye":[-235,274,179],"target":[2,-5,5],"fov":68,"sun":110}
 ],
 indy: [
  {"title":"Arrival plaza","eye":[-14,34,2.37],"target":[5,-13,10.22],"fov":82,"sun":128},
  {"title":"Water garden","eye":[12,92,2.21],"target":[14,2,10.65],"fov":69,"sun":-46},
  {"title":"Flight district","eye":[197,285,147],"target":[29,-4,2],"fov":67,"sun":77}
 ],
 bridgeport: [
  {"title":"Lodge entrance","eye":[10,23,2.21],"target":[1,-17,10.44],"fov":77,"sun":-117},
  {"title":"Outdoor classroom","eye":[-16,73,4.15],"target":[-4,29,5.8],"fov":72,"sun":119},
  {"title":"Hillside grounds","eye":[265,307,189],"target":[0,4,5],"fov":66,"sun":67}
 ],
 sterling: [
  {"title":"Town square","eye":[-8,26,2.28],"target":[2,-33,7.68],"fov":70,"sun":119},
  {"title":"Shaded arcade","eye":[80,-22,2.29],"target":[14,-23,3.56],"fov":71,"sun":-54},
  {"title":"Town center aerial","eye":[204,317,181],"target":[0,-5,4],"fov":68,"sun":101}
 ],
 heritage: [
  {"title":"Copper rotunda","eye":[14,29,2.22],"target":[0,-24,8.06],"fov":69,"sun":-62},
  {"title":"Timber studios","eye":[-38,34,2.16],"target":[-73,-5,5.88],"fov":73,"sun":112},
  {"title":"Round court","eye":[-237,258,154],"target":[-6,5,2],"fov":68,"sun":103}
 ],
 eagle: [
  {"title":"Radio astronomy court","eye":[17,57,2.65],"target":[0,1,16.4],"fov":76,"sun":103},
  {"title":"Laboratory porch","eye":[-70,59,2.2],"target":[-90,6,7.94],"fov":74,"sun":56},
  {"title":"Desert campus","eye":[-239,255,184],"target":[4,5,1],"fov":69,"sun":109}
 ],
 md: [
  {"title":"Earth science gallery","eye":[1.25,38,2.33],"target":[0,-9,10.62],"fov":76,"sun":129},
  {"title":"Planet exhibit","eye":[-6,28,2.22],"target":[-20,8,5.43],"fov":69,"sun":87},
  {"title":"Research court","eye":[-185,221,137],"target":[0,-6,4],"fov":65,"sun":121}
 ],
 ellington: [
  {title:'Flight apron', eye:[-754.526,-466.417,418.609], target:[62.922,-74.421,62.534], fov:47.054, shift:-.00953, sun:122, fill:.15, photo:0},
  {title:'Airfield plan', eye:[4.5,-3.6,1707.114], target:[4.5,-3.60016,.217], fov:50.773, sun:52, photo:1, plan:true,
    comparison:{eye:[36,-54.9,1707.114],target:[36,-54.90016,.217],fov:67.906915}},
  {title:'Hangar doors', eye:[-117,-138,7], target:[-87,-74,9], fov:65, sun:309, fill:.25},
  {title:'Garden courtyard', eye:[-5.09,0,3.13], target:[24.83,-5.12,4.89], fov:87, sun:55, fill:.54},
  {title:'Solar canopies', eye:[182,-276,25], target:[-7,-64,5], fov:73, sun:230, fill:.14},
  {title:'Garden courts', eye:[189.31,178.45,45], target:[80.69,62.07,5.43], fov:75, sun:-65, fill:.37},
  {title:'Terminal entrance', eye:[179,13,6], target:[92,7,12], fov:75, sun:35, fill:.21}
 ],
 tx: [
  {"title":"Astronaut memorial","eye":[0,514,3.05],"target":[0,395,5.9],"fov":77,"sun":22,"photo":4},
  {"title":"Rover test yard","eye":[-30,298,1.9],"target":[-42,282,2.1],"fov":69,"photo":10,"fill":0.2},
  {"title":"Stadium trail","eye":[283,-385,3.68],"target":[297,-485,14],"fov":74,"photo":11},
  {"title":"Water gardens","eye":[0,354,127],"target":[0,35,-8],"fov":64,"photo":15},
  {"title":"Bayou approach","eye":[0,701,154],"target":[0,174,-12],"fov":64,"photo":0}
 ],
 fl: [
  {"title":"Arrival canopy","eye":[-386,0,2.09],"target":[0,0,44],"fov":82,"photo":1,"fill":0.23},
  {"title":"Reflecting pool","eye":[-330,0,4.65],"target":[0,0,42],"fov":56,"sun":94,"photo":2},
  {"title":"Stadium field","eye":[273.7,-859,1.74],"target":[197,-892.65,13.38],"fov":74,"photo":12,"sun":265},
  {"title":"Cadet promenade","eye":[-210,-183,2.04],"target":[-210,-267,10.3],"fov":74,"photo":10},
  {"title":"Academic core","eye":[-400,0,104],"target":[-95,0,28],"fov":62,"photo":0}
 ],
 pittsburgh: [
  {"title":"Chapel walk","eye":[115.78,31.91,2.15],"target":[-10.65,-28.42,33.5],"fov":64,"photo":9},
  {"title":"Skytram lounge","eye":[94.73,85.22,17.14],"target":[-3.52,-26.96,36.8],"fov":78,"photo":12,"sun":-45},
  {"title":"Observatory","eye":[34.57,-56.72,5.08],"target":[101.88,-38.73,10.22],"fov":69,"photo":7,"sun":121},
  {"title":"Café steps","eye":[-84.2,-50.7,3.55],"target":[-122,-70,8.37],"fov":72,"photo":8}
 ],
 flagstaff: [
  {"title":"San Francisco Peaks","eye":[15,305,36],"target":[4,76,12],"fov":52,"photo":0},
  {"title":"Gateway","eye":[12.9,209,2.14],"target":[23,162,7],"fov":79,"photo":0},
  {"title":"Moon Yard façade","eye":[132,131,2.5],"target":[146,71,11.6],"fov":71,"sun":124},
  {"title":"Armillary","eye":[37.4,-28.7,2.1],"target":[-0.5,-82,10.82],"fov":70}
 ],
 philadelphia: [
  {"title":"Bellwether arrival","eye":[0,243,19.5],"target":[0,-35,29],"fov":53,"photo":0},
  {"title":"Reflecting pools","eye":[-42.85,103,2.25],"target":[-5,-37,19],"fov":64,"photo":0},
  {"title":"Academy steps","eye":[0,42,2.26],"target":[0,-37,21],"fov":86,"photo":0}
 ],
 springs: [
  {"title":"Academy quad","eye":[54.954,-2.246,4.18],"target":[-133.97,3.473,6.19],"fov":49,"photo":2},
  {"title":"Arrival gate","eye":[435.599,-461.172,2.05],"target":[423.218,-413.125,2.4],"fov":60,"photo":5},
  {"title":"Residence courtyard","eye":[235.185,217.037,2.15],"target":[263.666,234.718,6.2],"fov":80,"photo":6}
 ],
 reno: [
  {"title":"Ceremonial hall","eye":[-227.315,203.245,2.32],"target":[-287.568,126.125,14.7],"fov":76,"photo":3},
  {"title":"Student promenade","eye":[244.482,-176.392,2.17],"target":[171.287,-115.997,4.1],"fov":68,"photo":4},
  {"title":"Research terrace","eye":[28.044,216.523,7.04],"target":[-10.137,179.117,10.81],"fov":101,"photo":5}
 ],
 thirdcreek: [
  {"title":"Main entrance","eye":[327.0,-16.0,2.35],"target":[324.0,-102.0,12.8],"fov":65},
  {"title":"The Great Lawn","eye":[325.0,836.0,243],"target":[325.0,75.0,0],"fov":55,"photo":0},
  {"title":"South pavilion","eye":[328.3,423.0,2.07],"target":[321.0,368.0,11],"fov":86}
 ],
 oh: [
  {"title":"Ceremonial gateway","eye":[-155.0,56.0,2.18],"target":[-155.0,-14.0,10.91],"fov":80,"photo":0},
  {"title":"Reflecting pool","eye":[-250.0,-112.0,4.86],"target":[-250.0,-189.0,10],"fov":98,"photo":2},
  {"title":"Campus and grounds","eye":[-266.0,732.0,161],"target":[-190.0,38.0,2],"fov":62,"photo":1}
 ],
 ca: [
  {"title":"Montgomery Street","eye":[-33,51,2.35],"target":[-64,22,7.55],"fov":71},
  {"title":"Parade Ground","eye":[136,182,109],"target":[-42,-15,1],"fov":69}
 ],
 monroe: [
  {"title":"Shore quarters","eye":[45,-101,2.35],"target":[76,-67,5.7],"fov":66},
  {"title":"Mill Creek","eye":[154,-218,115],"target":[13,-36,2],"fov":72}
 ],
 sugargrove: [
  {"title":"Hedrick Drive","eye":[37,1.2,2.18],"target":[5,-22,6.1],"fov":72},
  {"title":"River valley","eye":[234,176,107],"target":[43,-20,0],"fov":71}
 ],
 wa: [
  {"title":"North lake","eye":[-14,-168,6.2],"target":[-10,-14,6.21],"fov":66},
  {"title":"East entrance","eye":[134,-1,2.03],"target":[94,0.2,4.15],"fov":71},
  {"title":"Garden terraces","eye":[118,-134,68],"target":[-20,-2,7],"fov":63}
 ],
 ut: [
  {"title":"Stewart Center","eye":[65,81,2.24],"target":[63,33,8.4],"fov":74},
  {"title":"Davis campus","eye":[164,195,90],"target":[53,22,0],"fov":69}
 ],
 la: [
  {"title":"Library Quad","eye":[25,61,2.18],"target":[26,103,7.23],"fov":73},
  {"title":"Library terrace","eye":[4,95.2,2.17],"target":[21,104,3.6],"fov":77},
  {"title":"Lakefront campus","eye":[-45,-101,77],"target":[16,19,3],"fov":72}
 ],
 innovation: [
  {"title":"Academic entrance","eye":[-16,87,2.28],"target":[10,31,12.25],"fov":71},
  {"title":"Oakdale hilltop","eye":[109,155,89],"target":[-14,-9,3],"fov":69}
 ],
 langley: [
  {"title":"Engineering court","eye":[50.931,46.454,2.18],"target":[4.736,-18.253,7.42],"fov":77},
  {"title":"Laboratory roofs","eye":[202.742,92.786,76],"target":[-13.033,-38.252,6],"fov":58}
 ],
 moffett: [
  {"title":"Research colonnade","eye":[-19.091,14.804,2.2],"target":[-62.72,-5.196,7.2],"fov":76},
  {"title":"Hangar and labs","eye":[-293,34.59,94],"target":[-3.429,-14.607,17],"fov":66}
 ],
 wallops: [
  {"title":"Learning center","eye":[-17.735,44.104,2.24],"target":[38.822,-0.581,8.88],"fov":74},
  {"title":"Science gallery","eye":[-162.597,31.409,60],"target":[33.608,-17.249,10],"fov":61}
 ],
 falcon: [
  {"title":"Innovation entrance","eye":[13.104,17.832,2.24],"target":[30.619,65.331,9.3],"fov":83},
  {"title":"Research park","eye":[95.364,-150.939,64],"target":[53.546,98.653,10],"fov":63}
 ],
 auburn: [
  {"title":"Trades gallery","eye":[-55.554,-4.482,2.12],"target":[-3.189,19.115,8.21],"fov":82},
  {"title":"Production halls","eye":[-153.433,232.488,112],"target":[49.04,13.289,1.74],"fov":63}
 ],
 kaysville: [
  {"title":"Wetland walk","eye":[-44.593,18.099,2.63],"target":[-44.393,-35.901,6.49],"fov":71},
  {"title":"Research gardens","eye":[119.297,109.099,63],"target":[-1.703,-58.901,6.6],"fov":65}
 ],
 northlv: [
  {"title":"The solar court","eye":[0,85,2.13],"target":[0,7,14.8],"fov":76},
  {"title":"Orbital sculpture","eye":[-54,90,2.27],"target":[-37,59,8.59],"fov":71},
  {"title":"Desert campus","eye":[-198,452,155],"target":[-4,-22,0],"fov":64}
 ],
 mesquite: [
  {"title":"Canyon walk","eye":[-5.1,74,2.47],"target":[6,-1,11],"fov":81},
  {"title":"Amphitheater","eye":[110,52,6.36],"target":[109,4,8.1],"fov":95},
  {"title":"Mesa terraces","eye":[273,322,142],"target":[-5,0,0],"fov":65}
 ],
 laughlin: [
  {"title":"Reflection court","eye":[2,97,2.45],"target":[0,6,12.65],"fov":84},
  {"title":"Planetarium garden","eye":[-123,110,2.25],"target":[-125,41,13],"fov":70},
  {"title":"Water garden overlook","eye":[-229,382,115],"target":[-4,6,0],"fov":68}
 ],
 nellis: [
  {"title":"Flight gallery","eye":[-2,82,2.06],"target":[0,0,13.46],"fov":87},
  {"title":"Sailplane court","eye":[106,93,2.51],"target":[118,48,5.87],"fov":57},
  {"title":"Aviation campus","eye":[212,373,141],"target":[0,0,0],"fov":69}
 ]
};

// Append the interiors after the original exterior views. Existing shared
// links therefore still resolve to the same places.
import {rooms} from './rooms.js?v=6';
for (const room of rooms) views[room.site].push(room);
export function matchPhoto(site,index,sites){
 const image=site.gallery[index];
 if(!image)return null;
 const target=image.model?sites[image.model]:site;
 if(!target)return null;
 const candidates=views[target.id];
 let photo=image.model?target.gallery.findIndex(item=>item.src===image.src):index;
 if(photo<0)return null;
 // Some publications include a tighter crop or a poster of the same view.
 if(site.id==='pittsburgh'&&(index===13||index===14))photo=12;
 if(site.id==='fl'&&(index===13||index===14))photo=1;
 let stop=candidates.findIndex(view=>view.interior&&view.photo===photo);
 if(stop<0)stop=candidates.findIndex(view=>view.photo===photo);
 return stop>=0?{target,index:stop,view:candidates[stop]}:null
}
