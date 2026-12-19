import React from 'react'
import { Link } from 'react-router-dom'

import Footer from '../../components/Footer/Footer'
import Header from '../../components/Header/Header'
import PageTop from '../../components/PageTop/PageTop'
import usePageTitle from '../../utils/usePageTitle'

export default function NotFound() {
  usePageTitle('Page not found')
  return (
    <>
      <Header />
      <main id="main">
        <PageTop
          title="Page not found"
          poseId="dog"
          action={<Link className="button" to="/start">Choose a pose</Link>}
        >
          There is nothing at this address. Pick a pose and start from there.
        </PageTop>
      </main>
      <Footer />
    </>
  )
}
