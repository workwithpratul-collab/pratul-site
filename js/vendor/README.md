# js/vendor: the site's libraries, kept on the site itself

Exact copies of the pinned versions the site used to load from the jsDelivr CDN, in the same folders
(`https://cdn.jsdelivr.net/npm/<the path below>`), so the page loads nothing from anyone else (no
third-party requests: see the privacy policy). Only the files the site imports are here.

| Library | Version | Used for |
|---|---|---|
| three | 0.187.0 | the 3D film and the phone's live summit (plus the GLTF/FBX loaders, BufferGeometryUtils, SkeletonUtils, RoundedBoxGeometry, and what they import) |
| @pixiv/three-vrm | 3.5.5 | the trekker (a VRM character) |
| gsap | 3.15.1 | animation (with ScrollTrigger, SplitText, Observer, and Flip with its utils/matrix.js for the case studies' filter) |
| lenis | 1.3.27 | smooth scrolling |

The import map in `index.html` points at these files, and `js/device.js` preloads them.

To change a version later: download the new files into a folder with the new version in its name (the
same path as on jsDelivr), point the import map and `js/device.js` at it, and remove the old folder.
