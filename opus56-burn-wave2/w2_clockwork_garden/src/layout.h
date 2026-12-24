// layout.h — fixed numbers of the garden that several files share. x=east, y=up, z=south, metres.
#pragma once
constexpr float EYE_X=.35f,EYE_Y=3.2f,EYE_Z=7.6f;             // main delivery camera
constexpr float PLAZA_R=8.2f;                                   // plaza terrace: y=0 inside this radius around the origin, retaining wall to the north
constexpr float GARDEN_Y=-2.4f;                                  // floor of the garden basin north of the terrace (z -10 .. -95, |x| < 60)
constexpr float CANAL_Y=-3.3f,CANAL_W=6.2f;                     // water level of the lower canal reach, full width
constexpr float SPRING_X=-14.6f,SPRING_Y=4.7f,SPRING_Z=-28.f;    // axis of the great mainspring barrel (axis = +z, towards the plaza)
constexpr float WHEEL_X=15.f,WHEEL_Y=1.8f,WHEEL_Z=-31.f,WHEEL_R=5.7f; // axis of the scoop wheel (axis = +z)
constexpr float BR_AX=-66.f,BR_AZ=-112.f,BR_BX=78.f,BR_BZ=-166.f,BR_Y=10.6f; // gear bridge: ends of its centre line and the height of its gear axes
// canal centre line from the spring basin below the palace to the lake (x,z). Water falls FALLS times between the basin and the lower reach.
constexpr float CANAL_PTS[][2]={{52,-332},{38,-285},{14,-240},{-8,-196},{-5,-152},{-2,-117},{-6,-88},{-3,-62},{3,-43.5f},{10.5f,-33.4f},{19,-31},{31,-30},{52,-28},{84,-24},{122,-22}};
constexpr float CANAL_TOP=43.f; constexpr int FALLS=13; constexpr float FALL_END=228.f; // metres along the canal at which the lower reach begins
constexpr float LAKE_X=172.f,LAKE_Z=-24.f,LAKE_RX=62.f,LAKE_RZ=46.f,LAKE_Y=-3.6f;
constexpr float PALACE_X=66.f,PALACE_Z=-366.f,PALACE_Y=52.f;     // palace terrace
// clock towers of ring 2: x, z, ground height of the knoll, relative size
constexpr float TOWERS[][4]={{-196,-226,40,.80f},{-138,-292,46,.95f},{-74,-338,50,1.05f},{-8,-372,53,1.10f},{142,-352,52,1.05f},{198,-292,45,.92f},{236,-214,37,.80f}};
