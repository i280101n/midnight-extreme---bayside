# Bayside garage

Serve the repository root and open /development/. Cars shows the owned fleet and dealership. Parts spends earned CP, with stages three and four unlocked by one and three leader wins respectively. Setup and Style are free adjustments. The existing bayline1 save stores each car independently.

## Driving contract

The dyno, purchase comparisons and race entry use spec(id, lv, st, vis) from development/data.js. Race entry snapshots the result through mySpec(). No garage code runs in the vehicle integrator.

* lv holds installed levels 0–4. Engine and intake affect wheel power P (W), transmission affects shift (s), tires and suspension affect mu, and aero affects df (downforce in g per squared m/s).
* st holds signed steps from −5 to 5. Differential lock is an arcade approximation. It scales the launch factor by up to ±8% of base and changes steering response by ∓0.35/s before tire and height modifiers. Zero preserves the original calibration. Tire force limits still apply. The launch readout is the nominal unassisted powertrain traction ceiling before road and axle limits.
* vis carries legacy turbo, tire, body, wing and stance inputs. New frontET and rearET values 0–6 encode −15 to +15 mm in 5 mm steps, default 3. Offsets affect wheel placement only. Face and light palettes affect the instrument cluster only.

Run python tests/garage.py and python tests/duel.py from the root with Playwright and Chromium installed.
