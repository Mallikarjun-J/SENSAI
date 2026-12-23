import React from 'react'

const Layout = ({ children }) => {
  return (
    <div>
        <div className="flex items-center justify-between mb-5">
            <h1 className='text-3xl sm:text-4xl md:text-5xl lg:text-6xl font-bold gradient-title'>Industry Insights</h1>
        </div>
      {children}
    </div>
  )
}

export default Layout
