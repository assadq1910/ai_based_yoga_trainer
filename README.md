# AI Yoga Trainer

A yoga trainer that runs in your browser. Pick a pose, step in front of your webcam, and it checks your shape and times how long you hold it. The longer you hold, the higher the sun climbs.

![The home page: a body drawn in light rings holds Tree pose in front of a rising sun](docs/home.jpg)

- **Seven poses:** Tree, Chair, Cobra, Warrior III, Downward dog, Shoulder stand and Triangle, each with instructions and a camera tip.
- **Live feedback:** your outline is blue while you find the pose and turns gold when it locks. If you are in a different pose, or partly out of view, the app says so.
- **Sound cues:** you can hear when a hold starts, reaches your goal and ends, so you don't have to look at the screen.
- **Private:** video never leaves your browser. There is no account, and your best times are saved only on your device.

![A session: the app has locked onto Tree pose and the hold clock is running](docs/session.jpg)

## Run it

You need [Node.js](https://nodejs.org) 18 or newer and a webcam.

```bash
git clone https://github.com/assadq1910/ai_based_yoga_trainer.git
cd ai_based_yoga_trainer
npm run setup
npm run dev
```

The app opens at <http://localhost:3000>. Choose a pose, press **Start** and allow the camera. Stand two to three metres back so your whole body is in view.

Run every command from the main folder, not from `frontend`. After pulling new changes, run `npm run setup` again.

| Command | What it does |
| --- | --- |
| `npm run setup` | Installs the packages |
| `npm run dev` | Starts the app for development |
| `npm test` | Runs the tests |
| `npm run build` | Writes the finished site to `frontend/build` |

To put the app online, upload `frontend/build` to any static host that uses **https**, because browsers block the camera on plain http addresses. Set the host to send unknown addresses to `index.html`.

## How it works

1. **Find the body.** [MoveNet Thunder](https://www.tensorflow.org/hub/tutorials/movenet) marks 17 points, from nose to ankles, in each video frame.
2. **Level the field.** The points are centred on the hips and scaled to one size, so height and distance from the camera don't matter.
3. **Score the shape.** A small neural network scores the points against the seven poses and "no pose".
4. **Time the hold.** The clock starts once the match has stayed at 90% for 0.3 seconds. It stops when the match has been below 70% for 0.7 seconds, so a short wobble doesn't end a good hold.

Both models are stored in this repository and run on your graphics card through [TensorFlow.js](https://www.tensorflow.org/js).

## How accurate it is

On the project's own test images the pose network is right 873 times out of 877, or 99.5%.

| Pose | Training images | Test images | Right |
| --- | ---: | ---: | ---: |
| Tree | 389 | 187 | 187 |
| Chair | 334 | 168 | 168 |
| Downward dog | 272 | 169 | 169 |
| Cobra | 236 | 194 | 194 |
| Warrior III | 177 | 139 | 135 |
| Shoulder stand | 42 | 8 | 8 |
| Triangle | 38 | 10 | 10 |
| No pose | 24 | 2 | 2 |

Expect lower accuracy in a real room:

- Nearly all test images show one computer-generated person. That person was not in the training images, but a real body, real clothes and real light are harder.
- Images in which MoveNet could not find every joint were left out: 134 of the 1,011 test images.
- Shoulder stand, Triangle and "no pose" had few training images, so they are the least proven. Ordinary standing can sometimes read as a pose.

## Project structure

```text
frontend/
  public/models/         the two models the app loads
  src/pages/             one folder per page; Yoga/ holds the setup and session screens
  src/utils/pose/        reads the body, scores it and times the hold
  src/utils/figure/      draws and animates the figures
classification model/
  yoga_poses/            training and test images, one folder per pose
  proprocessing.py       turns the images into body points (the two .csv files)
  training.py            trains the pose network
  model/                 the trained network
```

## Retrain the pose network

You need [Python](https://www.python.org) 3.12.

```bash
cd "classification model"
python -m venv .venv
.venv\Scripts\activate
pip install -r requirements.txt
python proprocessing.py
python training.py
```

On macOS or Linux, activate with `source .venv/bin/activate`. Skip `proprocessing.py` if you haven't changed any images, because its results are already in the repository.

Training overwrites `model/group1-shard1of1.bin`. To use the new network in the app, copy that file to `frontend/public/models/pose-classifier/`.

Keep the folder names in `yoga_poses` as they are, including the misspelled ones. The network numbers the poses in the alphabetical order of those folders, and the app relies on that order.

## Credits

Maintained by [Assad Qureshi](https://github.com/assadq1910).

Based on the YogaIntelliJ project, including its trained pose network. MoveNet and TensorFlow.js are by Google, under the Apache 2.0 licence.
