// classIndex is the classifier's output slot for the pose. Slot 3 is "no pose".
export const POSES = [
  {
    id: 'tree',
    name: 'Tree pose',
    sanskrit: 'Vrksasana',
    focus: 'Balance and focus',
    classIndex: 6,
    camera: 'Face the camera.',
    steps: [
      'Stand tall with your weight spread evenly over both feet.',
      'Shift onto one leg. Turn the other knee out and rest that foot on your inner thigh or calf, never on the knee.',
      'Press foot and leg into each other, then bring your palms together at your chest or overhead.',
      'Fix your eyes on one still point and breathe.'
    ],
    caution: 'Stand near a wall while you find your balance.'
  },
  {
    id: 'chair',
    name: 'Chair pose',
    sanskrit: 'Utkatasana',
    focus: 'Thighs and core',
    classIndex: 0,
    camera: 'Turn side-on to the camera.',
    steps: [
      'Stand with your feet hip-width apart.',
      'Raise your arms beside your ears, palms facing each other.',
      'Bend your knees and sit your hips back, as if reaching for a chair behind you.',
      'Keep your weight in your heels and your chest lifted.'
    ],
    caution: 'Bend less if your knees hurt.'
  },
  {
    id: 'cobra',
    name: 'Cobra',
    sanskrit: 'Bhujangasana',
    focus: 'Back and chest',
    classIndex: 1,
    camera: 'Lie side-on to the camera.',
    steps: [
      'Lie face down with your legs long and the tops of your feet on the mat.',
      'Place your hands under your shoulders, elbows close to your ribs.',
      'Press into your hands and lift your chest, keeping your hips on the mat.',
      'Draw your shoulders away from your ears and look ahead.'
    ],
    caution: 'Lift only as high as your lower back stays comfortable.'
  },
  {
    id: 'warrior',
    name: 'Warrior III',
    sanskrit: 'Virabhadrasana III',
    focus: 'Balance and legs',
    classIndex: 7,
    camera: 'Turn side-on to the camera.',
    steps: [
      'Stand tall, then step one foot forward and move your weight onto it.',
      'Tip forward from the hips while the other leg lifts straight behind you.',
      'Reach your arms forward until arms, back and leg make one long line.',
      'Keep the standing knee soft and your hips level.'
    ],
    caution: 'Keep a chair within reach while you learn the balance.'
  },
  {
    id: 'dog',
    name: 'Downward dog',
    sanskrit: 'Adho Mukha Svanasana',
    focus: 'Full-body stretch',
    classIndex: 2,
    camera: 'Turn side-on to the camera.',
    steps: [
      'Start on your hands and knees, with your hands a little ahead of your shoulders.',
      'Tuck your toes, press into your hands and lift your hips up and back.',
      'Lengthen your spine first, then straighten your legs as far as they allow.',
      'Let your head hang between your arms and sink your heels toward the mat.'
    ],
    caution: 'Keep your knees bent if your hamstrings are tight.'
  },
  {
    id: 'shoulderstand',
    name: 'Shoulder stand',
    sanskrit: 'Salamba Sarvangasana',
    focus: 'Core and shoulders',
    classIndex: 4,
    camera: 'Lie side-on to the camera.',
    steps: [
      'Lie on your back with folded blankets under your shoulders and your head on the floor.',
      'Bend your knees, roll your hips up and support your back with both hands.',
      'Walk your hands toward your shoulder blades and extend your legs upward.',
      'Look straight up. Do not turn your head while you are in the pose.'
    ],
    caution: 'Skip this one if you have a neck injury, high blood pressure or glaucoma, and learn it with a teacher first.'
  },
  {
    id: 'triangle',
    name: 'Triangle',
    sanskrit: 'Trikonasana',
    focus: 'Hips and side body',
    classIndex: 5,
    camera: 'Face the camera.',
    steps: [
      'Step your feet wide apart and turn one foot out to the side.',
      'Stretch your arms out at shoulder height.',
      'Reach over the turned-out foot, then lower that hand to your shin, ankle or the mat.',
      'Point the other arm straight up and keep both legs long.'
    ],
    caution: 'Rest your hand higher on your leg if your back starts to round.'
  }
]

export const GOALS = [15, 30, 60]

export const getPose = (id) => POSES.find((pose) => pose.id === id)

export const getPoseByClass = (classIndex) => POSES.find((pose) => pose.classIndex === classIndex)
