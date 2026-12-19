import React from 'react'

import Footer, { REPOSITORY } from '../../components/Footer/Footer'
import Header from '../../components/Header/Header'
import PageTop from '../../components/PageTop/PageTop'
import usePageTitle from '../../utils/usePageTitle'

export default function About() {
  usePageTitle('About')
  return (
    <>
      <Header />
      <main id="main">
        <PageTop title="About" poseId="chair">
          AI Yoga Trainer checks your pose through a webcam and times how long you hold it. Both of
          its models run inside your browser.
        </PageTop>

        <div className="page">
          <section className="page-section">
            <h2>How it works</h2>
            <ol>
              <li>
                <strong>Find the body.</strong> MoveNet Thunder marks 17 points on each video frame:
                nose, eyes, ears, shoulders, elbows, wrists, hips, knees and ankles.
              </li>
              <li>
                <strong>Level the field.</strong> The points are centred on your hips and scaled to one
                size, so your height and distance from the camera do not matter.
              </li>
              <li>
                <strong>Score the shape.</strong> A small neural network turns those points into a score
                for each of the seven poses, plus “no pose”.
              </li>
              <li>
                <strong>Time the hold.</strong> The clock starts at a 90% match and forgives a brief
                wobble before it stops.
              </li>
            </ol>
          </section>

          <section className="page-section">
            <h2>How accurate it is</h2>
            <div>
              <p>
                On the project’s own test images the pose network is right 873 times out of 877, or
                99.5%. Nearly all of those images show one computer-generated person who was not in the
                training data, and images with a joint that could not be found were left out.
              </p>
              <p>
                Expect lower accuracy in a real room. The network learned Shoulder stand and Triangle
                from about 40 images each and “no pose” from only 24, so ordinary standing can sometimes
                read as a pose.
              </p>
            </div>
          </section>

          <section className="page-section">
            <h2>Credits</h2>
            <ul>
              <li>
                Maintained by <a href="https://github.com/assadq1910">Assad Qureshi</a>. The{' '}
                <a href={REPOSITORY}>source code</a> is on GitHub.
              </li>
              <li>Based on the YogaIntelliJ project, including its trained pose network.</li>
              <li>MoveNet and TensorFlow.js are by Google, under the Apache 2.0 licence.</li>
              <li>The typefaces are Michroma and Barlow, under the SIL Open Font License.</li>
            </ul>
          </section>
        </div>
      </main>
      <Footer />
    </>
  )
}
