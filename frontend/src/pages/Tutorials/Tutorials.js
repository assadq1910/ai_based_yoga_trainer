import React from 'react'
import { Link } from 'react-router-dom'

import FigureCard from '../../components/FigureCard/FigureCard'
import Footer from '../../components/Footer/Footer'
import Header from '../../components/Header/Header'
import PageTop from '../../components/PageTop/PageTop'
import usePageTitle from '../../utils/usePageTitle'

export default function Tutorials() {
  usePageTitle('Guide')
  return (
    <>
      <Header />
      <main id="main">
        <PageTop title="Guide" poseId="triangle">
          How to set up your space, read the screen from your mat and fix a camera that will not start.
        </PageTop>

        <div className="page">
          <section className="page-section">
            <h2>Set up your space</h2>
            <ul>
              <li><strong>Distance.</strong> Stand two to three metres from the camera so your whole body fits, arms included.</li>
              <li><strong>Height.</strong> Put the camera at about waist height and keep it level. Lower it for poses on the floor.</li>
              <li><strong>Light.</strong> Light should fall on you, not come from a window behind you.</li>
              <li><strong>Clothes.</strong> Wear something that stands out from the wall and shows where your arms and legs are.</li>
              <li><strong>Company.</strong> Keep one person in view. The app follows a single body.</li>
            </ul>
          </section>

          <section className="page-section">
            <h2>Read the screen from your mat</h2>
            <div>
              <ul className="figure-cards">
                <FigureCard title="Blue outline" poseId="tree">
                  The app can see you and is comparing your shape with the pose. The sentence under the
                  picture tells you what to do next.
                </FigureCard>
                <FigureCard title="Gold outline" poseId="tree" lit>
                  The pose is locked and the clock is running. The sun climbs until you reach your
                  goal, and the clock keeps going after that.
                </FigureCard>
              </ul>
              <p className="page-note">
                With sound on you can follow along without looking. A bowl rings when the pose locks, a
                soft tick marks each second, two brighter bowls mark your goal, and a low one means the
                hold has ended.
              </p>
            </div>
          </section>

          <section className="page-section">
            <h2>If a pose will not lock</h2>
            <ul>
              <li>Follow the camera tip for that pose. Some read best from the side, others from the front.</li>
              <li>Keep your hands and feet in the picture. The app needs to see almost all of your joints.</li>
              <li>Move slowly into the full shape, then stay still. A lock needs a 90% match for about a third of a second.</li>
            </ul>
          </section>

          <section className="page-section">
            <h2>If the camera will not start</h2>
            <ol>
              <li>Allow camera access for this site. Look for the camera icon in the address bar, or open your browser’s site settings.</li>
              <li>Close other apps and tabs that may be using the camera, such as a video call.</li>
              <li>Reload the page. If that does not help, restart the browser.</li>
            </ol>
          </section>

          <section className="page-section">
            <h2>Practise safely</h2>
            <div>
              <p>
                The app compares your overall shape with a pose. It cannot see strain or tell whether a
                pose is right for your body. Stop if anything hurts, and ask a teacher or doctor first if
                you are injured, pregnant or new to yoga.
              </p>
              <p className="page-action"><Link className="button" to="/start">Choose a pose</Link></p>
            </div>
          </section>
        </div>
      </main>
      <Footer />
    </>
  )
}
