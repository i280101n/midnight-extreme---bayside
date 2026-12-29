# Bayside graybox route candidate

Issue #1. Separate branch from graphics-world; approved artwork and garage/vehicle systems remain untouched. The route is fictionalized, and exact geometry and an approximately 11.04 km loop are provisional, not owner-approved.

Route order: San Francisco social hub and exit ramps → Bay Bridge crossing → Caldecott freeway/tunnel → hill turnaround and hairpins → compact East Bay return → Richmond crossing → Marin drift section → Golden Gate crossing → San Francisco. Three existing meet exits are re-anchored to SF. Existing rendering/physics interfaces are retained, and city buildings are suppressed on the two technical sections so the road can be judged first.

Geometry check: `node development/tests/bayside-route.test.cjs`. Verified length 11,040 m; 2,760 samples; max sampled curvature 0.037225 1/m; max grade 9.31%; minimum centerline separation for nonlocal samples over 200 m apart 135.4 m; seam closure and exit/bridge zone checks pass. JavaScript syntax checks passed. These checks are not a gameplay, collision, rendering, or mobile performance sign-off. Road style, final distances, actual traffic behavior and full lap driving remain pending. No main-branch merge.
