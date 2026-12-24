import { auth } from '@clerk/nextjs/server'
import React from 'react'
import OnboardingForm from './_components/onboarding-form'
import { getUserOnboardingStatus } from '@/actions/user'
import { redirect } from 'next/navigation'

const OnboardingPage = async() => {
  const { userId } = await auth();
  if (!userId) {
    redirect("/sign-in");
  }

  const { isOnboarded } = await getUserOnboardingStatus();

  if(isOnboarded){
    redirect("/overview")
  }

  return (
    <main className="mx-auto max-w-2xl space-y-6">
      <div>
        <h1 className="text-2xl font-bold gradient-title sm:text-3xl md:text-4xl">
          Complete Your Profile
        </h1>
        <p className="mt-1 text-sm text-muted-foreground sm:text-base">
          Select your industry to get personalized career insights and recommendations.
        </p>
      </div>

      <OnboardingForm />
    </main>
  )
}

export default OnboardingPage
