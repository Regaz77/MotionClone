# Finishing timeline (HyperFrames)

This is look B v2 of the SHAN KIKON intro as a [HyperFrames](https://github.com/heygen-com/hyperframes)
project. The picture is the Remotion render (`../remotion`, composition `ShanKikonB`). The sound is
laid out here, so it can be edited clip by clip in the HyperFrames desktop app or its Studio preview:

* `#film`: the picture, muted.
* `#music`: the original track, extended. Its volume automation lane ducks 1–1.5 dB under the big
  moments and fades with the picture at the end.
* `sfx-01` … `sfx-100`: one `<audio>` clip per effect on the `sfx` bus, which carries a small room reverb.
  Each clip's comment names the film frame it belongs to and the sound it plays.

## Rebuild and render

```bash
cd ../remotion
python3 tools/slice_user_sfx.py MULTIPLE_SHUTTLE.wav GONE_FAST.wav DARK_GRAVEL_HIT.wav AIRY_SLICE.wav SNAPSHOT_WOOSH.wav
python3 tools/build_hf_finish.py out/SHAN_KIKON_INTRO_B_v2.mp4
cd ../hyperframes-finish
npx hyperframes check
npx hyperframes render --quality delivery -o renders/SHAN_KIKON_INTRO_B_v2_final.mp4
```

The cues themselves (frames, sounds, levels) are defined in `../remotion/tools/build_sfx.py`.
