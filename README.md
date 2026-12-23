# RoboLab — Virtual Robotics Studio

An offline interactive Class IX STEM/robotics project. The 3D robot is rendered in a normal HTML canvas using locally generated cuboid and cylinder geometry, perspective projection, face shading, and an animation loop. No server, internet, npm, framework, or API key is required.

## Run
1. Extract the ZIP.
2. Open `index.html` in Chrome, Edge, Firefox, or another modern browser.
3. Use the arrow buttons or keyboard arrows to move the robot, Wave/Scan/Demo for animations, and the sliders for head and arm servo angles. Select **Start voice command** and allow microphone access to command the robot by voice (for example, “move forward”, “turn left”, “wave”, or “stop”). Voice recognition requires a supported browser and may require HTTPS or localhost; the browser's speech service may also require an internet connection and may process audio outside this app. RoboLab does not record or store audio. Drag the model to orbit and scroll to zoom.
4. Review the parts and take the three-question knowledge check.

## Explain at school
- Sensors collect information about the environment.
- A controller processes input and issues commands.
- Motors and servos produce movement.
- A power supply provides electrical energy.
- Together these create a sense–process–act feedback loop.

This is a **software simulation** and all sensor, movement and battery telemetry is illustrative, not a physical hardware reading.

## Files
- index.html: website structure and accessible controls
- style.css: responsive layout, colors and typography
- script.js: 3D geometry, animation, controls and quiz
- README.md: setup and presentation notes

## Deploy on GitHub Pages
Create a repository, upload these four files at its root, then go to Settings > Pages > Deploy from a branch > main / (root) > Save. The website works as a static site with no build step.
