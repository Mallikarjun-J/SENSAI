"use client";
import useFetch from "@/hooks/use-fetch";

import { useState, useEffect } from "react";
import { useRouter } from "next/navigation";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { Loader2 } from "lucide-react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { Label } from "@/components/ui/label";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import {
  Select,
  SelectContent,
  SelectGroup,
  SelectItem,
  SelectLabel,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";

import { onboardingSchema } from "@/app/lib/schema";
import { updateUser } from "@/actions/user";
import { industries } from "@/data/industries";




const FIELD_CLASS =
  "w-full rounded-md border border-white/10 bg-white/5 px-4 text-sm text-white placeholder:text-muted-foreground shadow-none transition-colors hover:border-white/20 hover:bg-white/[0.08] focus-visible:border-white/30 focus-visible:ring-0";

const SELECT_TRIGGER_CLASS =
  "w-full cursor-pointer data-[size=default]:h-11 rounded-md border border-white/10 bg-white/5 px-4 text-sm text-white shadow-none transition-colors hover:border-white/20 hover:bg-white/[0.08] focus-visible:border-white/30 focus-visible:ring-0 data-[state=open]:border-white/30 dark:bg-white/5 dark:hover:bg-white/[0.08]";

const SELECT_CONTENT_CLASS =
  "z-50 max-h-72 w-[var(--radix-select-trigger-width)] rounded-xl border border-white/10 bg-[#121212] p-1.5 text-[#FAFAFA] shadow-2xl";

const SELECT_ITEM_CLASS =
  "cursor-pointer rounded-lg px-2.5 py-2 text-sm text-[#D4D4D8] transition-colors hover:bg-white hover:text-[#0A0A0A] focus:bg-white focus:text-[#0A0A0A] data-[highlighted]:bg-white data-[highlighted]:text-[#0A0A0A] hover:[&_svg]:text-[#0A0A0A] focus:[&_svg]:text-[#0A0A0A] data-[highlighted]:[&_svg]:text-[#0A0A0A]";

const OnboardingForm = () => {
  const router = useRouter();
  const [selectedIndustry, setSelectedIndustry] = useState(null);

  const {
    loading: updateLoading,
    fn: updateUserFn,
    data: updateResult,
  } = useFetch(updateUser);

  const {
    register,
    handleSubmit,
    formState:{errors},
    setValue,
    watch
  } = useForm({
  resolver: zodResolver(onboardingSchema),
  
});


  const onSubmit = async (values) => {


    try {
      const formattedIndustry = `${values.industry}-${values.subIndustry.toLowerCase().replace(/ /g, "-")}`;

      await updateUserFn({...values,industry: formattedIndustry,});
    } catch (error) {
      console.error("Onboarding error:", error);
    }
  };

  useEffect(() => {
    if (updateResult?.success && !updateLoading) {
      toast.success("Profile completed successfully!");
      router.push("/overview");
      router.refresh();
    }
  }, [updateResult, updateLoading, router]);

  const watchIndustry = watch("industry");



  return (
    <div className="rounded-xl border border-white/50 bg-[#0A0A0A] text-white shadow-sm p-6 sm:p-8">
      <form onSubmit={handleSubmit(onSubmit)} className="space-y-6">
        <div className="space-y-2">
          <Label htmlFor="industry" className="text-sm font-medium text-white">
            Industry
          </Label>
          <Select
            onValueChange={(value) => {
              setValue("industry", value, { shouldValidate: true });
              setSelectedIndustry(
                industries.find((ind) => ind.id === value)
              );
              setValue("subIndustry", "");
            }}
          >
            <input type="hidden" {...register("industry")} />
            <SelectTrigger id="industry" className={SELECT_TRIGGER_CLASS}>
              <SelectValue placeholder="Select an industry" />
            </SelectTrigger>
            <SelectContent
              className={SELECT_CONTENT_CLASS}
              position="popper"
              side="bottom"
              sideOffset={8}
            >
              <SelectGroup>
                <SelectLabel className="px-2.5 py-1.5 text-[11px] font-medium uppercase tracking-wider text-[#71717A]">
                  Industries
                </SelectLabel>
                {industries.map((ind) => (
                  <SelectItem
                    key={ind.id}
                    value={ind.id}
                    className={SELECT_ITEM_CLASS}
                  >
                    {ind.name}
                  </SelectItem>
                ))}
              </SelectGroup>
            </SelectContent>
          </Select>
          {errors.industry && (
            <p className="text-sm text-red-400">
              {errors.industry.message}
            </p>
          )}
        </div>

        {watchIndustry && (
          <div className="space-y-2">
            <Label htmlFor="subIndustry" className="text-sm font-medium text-white">
              Specialization
            </Label>
            <Select
              key={watchIndustry}
              onValueChange={(value) =>
                setValue("subIndustry", value, { shouldValidate: true })
              }
            >
              <input type="hidden" {...register("subIndustry")} />
              <SelectTrigger id="subIndustry" className={SELECT_TRIGGER_CLASS}>
                <SelectValue placeholder="Select your specialization" />
              </SelectTrigger>
              <SelectContent
                className={SELECT_CONTENT_CLASS}
                position="popper"
                side="bottom"
                sideOffset={8}
              >
                <SelectGroup>
                  <SelectLabel className="px-2.5 py-1.5 text-[11px] font-medium uppercase tracking-wider text-[#71717A]">
                    Specializations
                  </SelectLabel>
                  {selectedIndustry?.subIndustries.map((sub) => (
                    <SelectItem
                      key={sub}
                      value={sub}
                      className={SELECT_ITEM_CLASS}
                    >
                      {sub}
                    </SelectItem>
                  ))}
                </SelectGroup>
              </SelectContent>
            </Select>
            {errors.subIndustry && (
              <p className="text-sm text-red-400">
                {errors.subIndustry.message}
              </p>
            )}
          </div>
        )}

        <div className="space-y-2">
          <Label htmlFor="experience" className="text-sm font-medium text-white">
            Years of Experience
          </Label>
          <Input
            id="experience"
            type="number"
            min="0"
            max="50"
            placeholder="Enter years of experience"
            {...register("experience")}
            className={`${FIELD_CLASS} h-11 dark:bg-white/5`}
          />
          {errors.experience && (
            <p className="text-sm text-red-400">
              {errors.experience.message}
            </p>
          )}
        </div>

        <div className="space-y-2">
          <Label htmlFor="skills" className="text-sm font-medium text-white">
            Skills
          </Label>
          <Input
            id="skills"
            placeholder="e.g., Python, JavaScript, Project Management"
            {...register("skills")}
            className={`${FIELD_CLASS} h-11 dark:bg-white/5`}
          />
          <p className="text-xs text-muted-foreground">
            Separate multiple skills with commas
          </p>
          {errors.skills && (
            <p className="text-sm text-red-400">{errors.skills.message}</p>
          )}
        </div>

        <div className="space-y-2">
          <Label htmlFor="bio" className="text-sm font-medium text-white">
            Professional Bio
          </Label>
          <Textarea
            id="bio"
            placeholder="Tell us about your professional background..."
            className={`${FIELD_CLASS} h-32 resize-y py-3 dark:bg-white/5`}
            {...register("bio")}
          />
          {errors.bio && (
            <p className="text-sm text-red-400">{errors.bio.message}</p>
          )}
        </div>

        <Button
          type="submit"
          className="h-11 w-full cursor-pointer bg-white font-semibold text-black hover:bg-white/90"
          disabled={updateLoading}
        >
          {updateLoading ? (
            <>
              <Loader2 className="mr-2 h-4 w-4 animate-spin" />
              Saving...
            </>
          ) : (
            "Complete Profile"
          )}
        </Button>
      </form>
    </div>
  );
};

export default OnboardingForm;