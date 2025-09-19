import React, { useEffect, useState } from "react";
import { Controller, useForm } from "react-hook-form";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import * as yup from "yup";
import { yupResolver } from "@hookform/resolvers/yup";
import { Button } from "@/components/ui/button";
import { fetchApi } from "@/lib/fetchApi";
import CountryDropdown from "@/app/components/CountryDropdown";
import type { Country } from "@/app/components/CountryDropdown";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { LoaderCircle } from "lucide-react";
import { toast } from "sonner";
import { DURATION_OPTIONS, JOB_STATUS_OPTIONS } from "@/lib/constant";

export interface JobFormValues {
  title: string;
  personCount: string;
  budget: string;
  duration: string;
  locationId: string;
  description: string;
  status?: "ACTIVE" | "HIRED" | "DEPRECATED";
}

interface JobFormProps {
  defaultValues?: Partial<JobFormValues>;
  handleCancel: () => void;
  selectedJob?: {
    title?: string;
    personCount?: string | number;
    budget?: string | number;
    duration?: string;
    location?: Country;
    status?: "ACTIVE" | "HIRED" | "DEPRECATED";
    description?: string;
  };
  handleOnSave: () => void;
}

const jobFormSchema = yup.object().shape({
  title: yup.string().required("Title is required"),
  personCount: yup.string().required("Person count is required"),
  budget: yup.string().required("Budget is required"),
  duration: yup
    .string()
    .oneOf(
      ["LESS_THAN_MONTH", "SIX_MONTHS", "ONE_YEAR"],
      "Duration is required"
    )
    .required("Duration is required"),
  locationId: yup.string().required("Location is required"),
  description: yup.string().required("Description is required"),
  status: yup.string().oneOf(["ACTIVE", "HIRED", "DEPRECATED"]).notRequired(),
});

const JobForm: React.FC<JobFormProps> = ({
  defaultValues,
  handleCancel,
  selectedJob,
  handleOnSave,
}) => {
  const {
    register,
    handleSubmit,
    setValue,
    watch,
    reset,
    control,
    formState: { errors },
  } = useForm<JobFormValues>({
    resolver: yupResolver(jobFormSchema),
    defaultValues: {
      title: "",
      personCount: "",
      budget: "",
      duration: selectedJob?.duration || "",
      locationId: "",
      description: "",
      status: "ACTIVE",
      ...defaultValues,
    },
  });

  const [countryObject, setCountryObject] = useState<Country | undefined>(
    undefined
  );
  const [isLoading, setIsLoading] = useState(false);
  const onSubmit = async (data: JobFormValues) => {
    setIsLoading(true);
    const payload = {
      ...data,
      personCount: Number(data.personCount),
      budget: Number(data.budget),
    };
    try {
      let res;
      if (selectedJob) {
        res = await fetchApi(`/jobs/${selectedJob?.id}`, {
          method: "PATCH",
          body: JSON.stringify(payload),
        });
      } else {
        res = await fetchApi("/jobs", {
          method: "POST",
          body: JSON.stringify(payload),
        });
      }
      if (res) {
        handleOnSave();
        toast.success(
          selectedJob ? "Job updated successfully" : "Job created successfully"
        );
      }
      handleCancel();
    } catch (error) {
      toast.error(error?.message || "Something went wrong");
      console.log(error);
    } finally {
      setIsLoading(false);
    }
  };

  useEffect(() => {
    if (selectedJob) {
      reset({
        title: selectedJob.title ?? "",
        budget: selectedJob.budget ? String(selectedJob.budget) : "",
        personCount: selectedJob.personCount
          ? String(selectedJob.personCount)
          : "",
        duration: selectedJob.duration,
        locationId: selectedJob.location?.id ?? "",
        status: selectedJob.status ?? "ACTIVE",
        description: selectedJob.description ?? "",
      });
      setCountryObject(selectedJob.location);
    }
  }, [selectedJob, reset]);

  return (
    <form className="flex flex-col gap-3" onSubmit={handleSubmit(onSubmit)}>
      <div>
        <Input
          placeholder="Title"
          {...register("title", { required: true })}
          className="bg-gray-900 text-white"
        />
        {errors.title && (
          <span className="text-red-500 text-sm">{errors.title.message}</span>
        )}
      </div>
      <div>
        <Input
          type="number"
          placeholder="PersonCount"
          className="bg-gray-900 text-white"
          {...register("personCount", { required: true })}
        />
        {errors.personCount && (
          <span className="text-red-500 text-sm">
            {errors.personCount.message}
          </span>
        )}
      </div>
      <div>
        <Input
          placeholder="Budget"
          {...register("budget")}
          className="bg-gray-900 text-white"
        />
        {errors.budget && (
          <span className="text-red-500 text-sm">{errors.budget.message}</span>
        )}
      </div>
      <div>
        <Controller
          name="duration"
          control={control}
          defaultValue={selectedJob?.duration || ""}
          render={({ field: { onChange, value } }) => (
            <Select onValueChange={(val) => onChange(val)} value={value || ""}>
              <SelectTrigger className="w-full bg-gray-900 text-white">
                <SelectValue placeholder="Select a duration" />
              </SelectTrigger>
              <SelectContent>
                {DURATION_OPTIONS.map((option, index) => (
                  <SelectItem value={option?.value} key={index}>
                    {option?.label}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          )}
        />
        {errors.duration && (
          <span className="text-red-500 text-sm">
            {errors.duration.message}
          </span>
        )}
      </div>
      <div>
        <CountryDropdown
          value={countryObject}
          onChange={(value) => {
            setCountryObject(value);
            setValue("locationId", value?.id);
          }}
        />
        {errors.locationId && !watch("locationId") && (
          <span className="text-red-500 text-sm">
            {errors.locationId.message}
          </span>
        )}
      </div>
      {selectedJob && (
        <div>
          <Select
            onValueChange={(value) =>
              setValue("status", value as JobFormValues["status"])
            }
            value={watch("status")}
          >
            <SelectTrigger className="w-full bg-gray-900 text-white">
              <SelectValue placeholder="Select a status" />
            </SelectTrigger>
            <SelectContent>
              {JOB_STATUS_OPTIONS.map((option, index) => (
                <SelectItem value={option?.value} key={index}>
                  {option?.label}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
        </div>
      )}
      <div>
        <Textarea
          placeholder="Description"
          {...register("description")}
          className="bg-gray-900 text-white"
        />
        {errors.description && (
          <span className="text-red-500 text-sm">
            {errors.description.message}
          </span>
        )}
      </div>
      <div className="flex justify-end gap-2">
        <Button type="button" variant={"secondary"} onClick={handleCancel}>
          Cancel
        </Button>
        <Button
          type="submit"
          disabled={isLoading}
          className="bg-yellow-500 hover:bg-yellow-600"
        >
          {isLoading ? (
            <div>
              <LoaderCircle className="animate-spin" />
            </div>
          ) : (
            "Submit"
          )}
        </Button>
      </div>
    </form>
  );
};

export default JobForm;
