// Keep room code and high-resolution display textures off the map’s critical path.
export const rooms = [
 {"site":"fl","photo":1,"title":"Arrival hall","eye":[0,0,1.7],"target":[0,-20,1.7],"fov":77.31961650818019,"shift":0.28707718993928877,"fill":1.12,"sun":35,"floor":0,"ceiling":6.17,"bounds":[-12.04,-16.25,12.04,7.57],"file":"florida.js","interior":true},
 {"site":"fl","photo":3,"title":"Launch auditorium","eye":[0,0,10.36],"target":[0,-52.8,10.36],"fov":77.54375619109064,"shift":-0.21777777777777774,"fill":0.73,"sun":-15,"floor":8.73,"ceiling":21.23,"bounds":[-12.87,-1.46,12.87,3.04],"file":"florida.js","interior":true},
 {"site":"fl","photo":7,"title":"Hangar exhibition","eye":[0,0,1.72],"target":[0,-54,1.72],"fov":60.87387670536048,"shift":0.33514986376021794,"fill":1.13,"sun":-33,"floor":0,"ceiling":15.5,"bounds":[-26,-114,26,7.72],"file":"florida.js","interior":true},
 {"site":"fl","photo":8,"title":"Spaceflight simulation theater","eye":[0,0,10.36],"target":[0,-52.8,10.36],"fov":76.80794661896418,"shift":-0.220103986135182,"fill":0.39,"sun":-25,"floor":8.73,"ceiling":21.23,"bounds":[-12.87,-1.46,12.87,3.04],"file":"florida.js","interior":true},
 {"site":"flagstaff","photo":1,"title":"Moon Yard","eye":[0,0,4.95],"target":[16,-16,2.29764],"fov":64.89327,"shift":0,"fill":1,"floor":0,"ceiling":10.7,"bounds":[-9.52,-33.870000000000005,37.760000000000005,7.92],"file":"moon-yard.js","interior":true},
 {"site":"flagstaff","photo":2,"title":"Mission operations room","eye":[0,0,1.68],"target":[5.343,-8.453,1.68],"fov":70.1,"shift":0.0569,"fill":1,"floor":0,"ceiling":5.33,"bounds":[-2.48,-20.5,21.62,3.49],"file":"flagstaff.js","interior":true},
 {"site":"flagstaff","photo":3,"title":"CubeSat engineering laboratory","eye":[0,0,1.565],"target":[7.28152,-6.85415,1.565],"fov":52.6226,"shift":-0.30273,"fill":1,"floor":0,"ceiling":3.41,"bounds":[-3.39,-8.29,7.92,3.89],"file":"flagstaff.js","interior":true},
 {"site":"mesa","photo":5,"title":"Mission Operations Center","eye":[367,184.7,3.065],"target":[367,171.41,3.325],"fov":72,"shift":0,"fill":1,"floor":1.19,"ceiling":4.65,"bounds":[360.36,172.09,373.64,186.59],"file":"mesa.js","interior":true},
 {"site":"mesa","photo":6,"title":"Lunar robotics lab","eye":[54,-13.6,6],"target":[54,-29,6.96],"fov":86,"shift":0,"fill":0.98,"floor":4.3,"ceiling":11.47,"circle":[54,-23,10.5],"file":"mesa.js","interior":true},
 {"site":"mesa","photo":7,"title":"Spacecraft workshop","eye":[0,0,1.7],"target":[0,-8,1.7],"fov":75.14,"shift":0.094,"fill":1.18,"ceiling":5.08,"bounds":[-5.76,-10,5.76,5.96],"file":"mesa-extra.js","interior":true},
 {"site":"mesa","photo":8,"title":"Lecture theater","eye":[67,317.42,3.55],"target":[67,305.1,3.55],"fov":83,"shift":0.224,"fill":0.92,"floor":1.205,"ceiling":4.35,"bounds":[58.9,305.36,75.1,320.02],"circle":[67,312,8.1],"file":"mesa.js","interior":true},
 {"site":"mesa","photo":9,"title":"Skylit atrium","eye":[0,0,1.7],"target":[-1.195,-10,1.7],"fov":75.144,"shift":0.284,"fill":1.31,"ceiling":3.278,"bounds":[-8.11,-34.79,5.47,6.23],"file":"mesa-extra.js","interior":true},
 {"site":"mesa","photo":12,"title":"Horizon Bay lounge","eye":[0,0,1.519],"target":[7.16,-6.982,1.519],"fov":70.011,"shift":0.0125,"fill":1.05,"ceiling":4.176,"bounds":[-8.714,-19.07,8.678,9.619],"file":"mesa-extra.js","interior":true},
 {"site":"oh","photo":3,"title":"Planetary surface laboratory","eye":[0,0,1.7],"target":[-2.82,-9.05,1.7],"fov":70.535,"shift":0.36715,"fill":1.13,"bounds":[-39,-66,18,19],"ceiling":12.3,"file":"labs.js","interior":true},
 {"site":"pittsburgh","photo":10,"title":"Inside the chapel","eye":[0.49,10,1.21],"target":[-1.38,-4,1.21],"fov":91,"shift":0.443,"comparison":{"fov":49,"shift":0.598},"fill":1,"floor":0,"ceiling":19.4,"bounds":[-7.95,-10.48,7.95,15.12],"file":"pittsburgh.js","interior":true},
 {"site":"pittsburgh","photo":12,"title":"Skytram lounge","eye":[0,0,17.11],"target":[0,-9,17.11],"fov":74,"shift":0.076,"sun":-8,"fill":1,"floor":15.46,"ceiling":20.16,"bounds":[-11.8,-5.4,11.8,13.36],"file":"lounge.js","interior":true},
 {"site":"pittsburgh","photo":15,"title":"Innovation Hub","eye":[0,0,1.63],"target":[0,-12,1.63],"fov":64,"shift":0.2116991643454038,"floor":0,"ceiling":4.15,"mirrorFloor":true,"fill":1.12,"dusk":0.42,"sun":12,"sunPosition":[73.78,-374,66.82],"bounds":[-17,-31,17,10],"file":"hub.js","interior":true},
 {"site":"pittsburgh","photo":16,"title":"Student union lobby","eye":[0,0,1.68],"target":[0,-1,1.68],"fov":69,"shift":0.15,"fill":1,"floor":0,"ceiling":8.02,"bounds":[-15.2,-20.68,10.27,5.47],"file":"pittsburgh.js","interior":true},
 {"site":"pittsburgh","photo":17,"title":"Upperclass apartment","eye":[0,0,1.395],"target":[0,-1,1.395],"fov":65.5,"shift":-0.03,"fill":1,"floor":0,"ceiling":2.74,"bounds":[-2.923,-8.93,5.19,2.035],"file":"pittsburgh.js","interior":true},
 {"site":"pittsburgh","photo":18,"title":"Academic ring classroom","eye":[0,0,1.44],"target":[0,-1,1.44],"fov":70,"shift":-0.014,"fill":1,"floor":0,"ceiling":3.43,"bounds":[-6.95,-9.893,9.03,4.251],"file":"pittsburgh.js","interior":true},
 {"site":"pittsburgh","photo":19,"title":"Drone range and flight laboratory","eye":[0,0,1.68],"target":[0,-10,1.68],"fov":77.5,"shift":-0.102,"fill":1,"bounds":[-16.76,-26.74,12.72,5.76],"floor":0,"ceiling":5.67,"file":"engineering.js","interior":true},
 {"site":"pittsburgh","photo":20,"title":"Aeronautics research laboratory","eye":[0,0,1.58],"target":[0,-10,1.58],"fov":75,"shift":0.08,"fill":1,"bounds":[-14.75,-35.75,21.75,7.75],"floor":0,"ceiling":7.56,"file":"engineering.js","interior":true},
 {"site":"pittsburgh","photo":21,"title":"Space power research","eye":[0,0,1.56],"target":[0,-10,1.56],"fov":75,"shift":-0.058,"fill":1,"bounds":[-9.7,-19.76,8.02,5.76],"floor":0,"ceiling":4.09,"file":"engineering.js","interior":true},
 {"site":"pittsburgh","photo":22,"title":"Robotics production floor","eye":[0,0,1.7],"target":[0,-16.8,1.7],"fov":69.86,"shift":0,"fill":1,"floor":0,"ceiling":5.7,"bounds":[-8.62,-25.2,12.31,7.7],"file":"robotics.js","interior":true},
 {"site":"pittsburgh","photo":23,"title":"Rover testing arena","eye":[0,0,1.805],"target":[0,-15,1.805],"fov":65.1,"shift":-0.121,"fill":1,"floor":0,"ceiling":4.06,"bounds":[-7.87,-7.26,7.49,5.04],"file":"robotics.js","interior":true},
 {"site":"pittsburgh","photo":24,"title":"Mission operations room","eye":[0,0,1.508],"target":[0,-11.7,1.508],"fov":82,"shift":0.091,"fill":1,"floor":0,"ceiling":5.21,"bounds":[-10.44,-12.21,10.39,4.21],"file":"robotics.js","interior":true},
 {"site":"pittsburgh","photo":31,"title":"Skylit atrium","eye":[0,0,5.58],"target":[0,-9,5.58],"fov":80.67,"shift":0.0214,"fill":1.14,"sun":-27,"floor":3.91,"ceiling":7.21,"bounds":[-6.02,-27.77,26.71,4.91],"file":"skylight.js","interior":true},
 {"site":"pittsburgh","photo":32,"title":"Windowed research laboratory","eye":[0,0,1.7],"target":[-6.816387600233341,-7.316888688738209,1.7],"fov":64.53582052827716,"shift":-0.1456310679611651,"fill":1.116,"ceiling":3.974,"bounds":[-24.7,-14.07,7.7,7.7],"file":"wetlab.js","interior":true},
 {"site":"pittsburgh","photo":33,"title":"Bioastronautics dome","eye":[0,0,1.63],"target":[-4.841229182759271,-8.75,1.63],"fov":79.37427,"shift":0.1617647,"floor":0,"ceiling":15.9,"bounds":[-32.48,-65.46,32.48,22.46],"fill":1.24,"file":"biodome.js","interior":true},
 {"site":"pittsburgh","photo":34,"title":"Plant growth chamber","eye":[0,0,1.58],"target":[0,-9,1.58],"fov":58.17868,"shift":-0.070588,"fill":1.1,"floor":0,"ceiling":9,"circle":[0,-9,28.67],"file":"growth.js","interior":true},
 {"site":"pittsburgh","photo":35,"title":"Plant research lab","eye":[0,0,1.63],"target":[0,-7,1.63],"fov":58.2481,"shift":-0.51176,"fill":1.14,"floor":0,"ceiling":2.87,"bounds":[-5.78,-17.91,4.66,3.88],"file":"plantlab.js","interior":true},
 {"site":"pittsburgh","photo":36,"title":"Shared dorm room","eye":[0,0,1.35],"target":[0,-4.08,1.35],"fov":71.8,"portraitFov":105,"shift":-0.085,"fill":1.12,"floor":0,"ceiling":2.69,"bounds":[-1.72,-3.29,2.31,2.16],"file":"dorm.js","interior":true},
 {"site":"springs","photo":7,"title":"Mission operations teaching center","eye":[0,0,1.7],"target":[-7.39,-6.737,1.7],"fov":68.25,"shift":-0.383,"fill":1,"floor":0,"ceiling":3.02,"bounds":[-8.16,-7.03,1.19,2.16],"file":"colorado.js","interior":true},
 {"site":"springs","photo":8,"title":"Lunar engineering laboratory","eye":[0,0,1.7],"target":[6.71,-11,1.7],"fov":51.957,"shift":-0.03776,"fill":1.096,"bounds":[-3.87,-22.02,24.22,6.96],"ceiling":8.2,"file":"labs.js","interior":true},
 {"site":"tx","photo":7,"title":"Lunar mission classroom","eye":[3.4143081534432,10.342458401815799,1.6],"target":[-1.1323769965011263,1.4358510708914274,1.6],"fov":83.13357976504699,"shift":0.3286908077994429,"fill":1.15,"floor":0,"ceiling":5.55,"bounds":[-3.88,0.36,3.85,13.49],"file":"texas.js","interior":true},
 {"site":"tx","photo":8,"title":"Student residence","eye":[0,6.01,1.5],"target":[0,0,1.5],"fov":80.4,"shift":0,"fill":1,"bounds":[-2,0.16,2,6.91],"floor":0,"ceiling":2.97,"file":"houston.js","interior":true},
 {"site":"tx","photo":9,"title":"Main auditorium","eye":[3.41510291,23,2.05],"target":[-1.2204194964633857,14.139304089453475,2.05],"fov":71.31250413379526,"shift":0.2395543175487465,"floor":0.36,"ceiling":8.4,"bounds":[-12.9,0.7,12.9,26.56],"fill":1.18,"file":"texas.js","interior":true},
 {"site":"tx","photo":12,"title":"Student commons","eye":[0,0,1.65],"target":[0,-15,1.65],"fov":80.36,"shift":0.255,"fill":1.09,"bounds":[-16.57,-34.42,16.57,5.66],"floor":0,"ceiling":7.45,"file":"houston.js","interior":true},
];
const cache=new Map();
export function ensureRoom(view){
 if(!view.interior||view.build)return Promise.resolve(view);
 if(view.sourceRoom)return ensureRoom(view.sourceRoom).then(room=>{view.build=room.build;return view});
 if(!cache.has(view.file))cache.set(view.file,import('./interiors/'+view.file+'?v=7').catch(e=>{cache.delete(view.file);throw e}));
 return cache.get(view.file).then(module=>{
   const room=module.rooms.find(r=>r.photo===view.photo&&r.site===view.site);
   if(!room)throw new Error('Room definition missing');
   view.build=room.build;return view
 })
}
