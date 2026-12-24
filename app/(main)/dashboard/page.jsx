import { auth } from '@clerk/nextjs/server';
import { getIndustryInsights } from '@/actions/dashboard';
import { getUserOnboardingStatus, getUserProfile } from '@/actions/user'
import { redirect } from 'next/navigation';
import React from 'react'
import DashboardView from './_components/dashboard-view';

const IndustryInsightsPage = async() => {
  const { userId } = await auth();
  if (!userId) {
    redirect("/sign-in");
  }

  const {isOnboarded} = await getUserOnboardingStatus();

  if(!isOnboarded){
    redirect("/onboarding");
  }

  const [insights, userProfile] = await Promise.all([
    getIndustryInsights(),
    getUserProfile(),
  ]);

  return (
    <div className="w-full min-w-0">
      <DashboardView insights={insights} userProfile={userProfile} />
    </div>
  )
}

export default IndustryInsightsPage
