import React, { useState, useEffect } from "react";
import Select, { MultiValue, ActionMeta } from "react-select";
import "react-datepicker/dist/react-datepicker.css";
import Cookies from "js-cookie";

interface InterviewerOption {
  value: string;
  label: string;
}

interface Freelancer {
  id: string;
  firstName?: string;
  lastName?: string;
  email?: string;
}

interface ScheduleInterviewModalProps {
  isOpen: boolean;
  onClose: () => void;
  interviewerOptions: InterviewerOption[];
  freelancer: Freelancer | null;
  onSuccess?: () => void;
}

// Helper to generate Google Calendar link
function generateGoogleCalendarLink({
  title,
  description,
  start,
  end,
  location,
}: {
  title: string;
  description: string;
  start: Date;
  end: Date;
  location?: string;
}) {
  const formatDate = (date: Date) =>
    date.toISOString().replace(/-|:|\..+/g, "");
  return (
    "https://calendar.google.com/calendar/render?action=TEMPLATE" +
    `&text=${encodeURIComponent(title)}` +
    `&dates=${formatDate(start)}/${formatDate(end)}` +
    (description ? `&details=${encodeURIComponent(description)}` : "") +
    (location ? `&location=${encodeURIComponent(location)}` : "")
  );
}

// Add fetchUserById and updateUserCalendarUrl helpers
async function fetchUserById(userId: string) {
  const authToken = Cookies.get("authToken");
  const baseApiUrl = process.env.NEXT_PUBLIC_API_URL || "";
  const response = await fetch(`${baseApiUrl}/admin/admin-user/${userId}`, {
    method: "GET",
    headers: {
      Authorization: `Bearer ${authToken}`,
      "Content-Type": "application/json",
    },
  });
  if (!response.ok) return null;
  const user = await response.json();
  return user;
}

async function updateUserCalendarUrl(userId: string, calendarUrl: string) {
  const authToken = Cookies.get("authToken");
  const baseApiUrl = process.env.NEXT_PUBLIC_API_URL || "";
  const response = await fetch(`${baseApiUrl}/admin/admin-user/${userId}`, {
    method: "PATCH",
    headers: {
      Authorization: `Bearer ${authToken}`,
      "Content-Type": "application/json",
    },
    body: JSON.stringify({ calendarUrl }),
  });
  return response.ok;
}

export default function ScheduleInterviewModal({
  isOpen,
  onClose,
  interviewerOptions,
  freelancer,
  onSuccess,
}: ScheduleInterviewModalProps) {
  const [selectedInterviewer, setSelectedInterviewer] =
    useState<InterviewerOption | null>(null);
  const [interviewerProfiles, setInterviewerProfiles] = useState<{
    [id: string]: any;
  }>({});
  const [calendarUrls, setCalendarUrls] = useState<{ [id: string]: string }>(
    {}
  );
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  useEffect(() => {
    if (isOpen) {
      setSelectedInterviewer(null);
      setError("");
      setInterviewerProfiles({});
      setCalendarUrls({});
    }
  }, [isOpen]);

  // Fetch full user profile for selected interviewer
  useEffect(() => {
    if (
      selectedInterviewer &&
      !interviewerProfiles[selectedInterviewer.value]
    ) {
      (async () => {
        const profile = await fetchUserById(selectedInterviewer.value);
        setInterviewerProfiles((prev) => ({
          ...prev,
          [selectedInterviewer.value]: profile,
        }));
        setCalendarUrls((prev) => ({
          ...prev,
          [selectedInterviewer.value]: profile?.calendarLink || "",
        }));
      })();
    }
    // eslint-disable-next-line
  }, [selectedInterviewer]);

  const handleSchedule = async () => {
    setLoading(true);
    setError("");
    try {
      // Save new calendar URL if entered
      if (selectedInterviewer) {
        const profile = interviewerProfiles[selectedInterviewer.value];
        const url = calendarUrls[selectedInterviewer.value]?.trim();
        if (!profile?.calendarUrl && url) {
          if (!/^https?:\/\/.+/.test(url)) {
            setError(
              "Calendar URL must be a valid URL (starting with http or https)"
            );
            setLoading(false);
            return;
          }
          await updateUserCalendarUrl(selectedInterviewer.value, url);
        }
      }
      const authToken = Cookies.get("authToken");
      const baseApiUrl = process.env.NEXT_PUBLIC_API_URL || "";
      if (!authToken || !baseApiUrl)
        throw new Error("Missing auth token or API URL");
      if (!freelancer) throw new Error("No freelancer selected");
      const interviewerId = selectedInterviewer
        ? selectedInterviewer.value
        : null;
      if (!interviewerId) throw new Error("No interviewer selected");
      // Determine the calendarUrl to send
      let calendarUrlToSend = "";
      const profile = interviewerProfiles[interviewerId];
      if (profile?.calendarUrl) {
        calendarUrlToSend = profile.calendarUrl;
      } else if (calendarUrls[interviewerId]) {
        calendarUrlToSend = calendarUrls[interviewerId];
      }
      const res = await fetch(
        `${baseApiUrl}/admin/freelancer-interviewer-assignment`,
        {
          method: "POST",
          headers: {
            "Content-Type": "application/json",
            Authorization: `Bearer ${authToken}`,
          },
          body: JSON.stringify({
            freelancerId: freelancer.id,
            interviewerId: interviewerId,
            calendarLink: calendarUrlToSend || "",
          }),
        }
      );
      if (!res.ok) throw new Error(await res.text());
      onSuccess && onSuccess();
      onClose();
    } catch (err) {
      if (err instanceof Error)
        setError(err.message || "Failed to schedule interview");
      else setError("Failed to schedule interview");
    } finally {
      setLoading(false);
    }
  };

  if (!isOpen) return null;

  return (
    <>
      {/* Blurred background */}
      <div className="fixed inset-0 z-50 bg-black/40 backdrop-blur-sm" />
      <div className="fixed z-60 left-1/2 top-1/2 -translate-x-1/2 -translate-y-1/2 bg-gray-900 text-white rounded-lg p-6 w-full max-w-md shadow-xl">
        <button
          onClick={onClose}
          className="absolute top-2 right-2 text-gray-300 hover:text-white p-1 cursor-pointer"
          aria-label="Close"
        >
          <svg
            className="w-5 h-5"
            fill="none"
            viewBox="0 0 24 24"
            stroke="currentColor"
          >
            <path
              strokeLinecap="round"
              strokeLinejoin="round"
              strokeWidth={2}
              d="M6 18L18 6M6 6l12 12"
            />
          </svg>
        </button>
        <h3 className="text-xl font-semibold mb-4">Schedule Interview</h3>
        <div className="mb-4">
          <label className="block mb-2 text-sm">Select Interviewer</label>
          <Select
            isMulti={false}
            isSearchable
            options={interviewerOptions}
            value={selectedInterviewer}
            onChange={(newValue: any) => setSelectedInterviewer(newValue)}
            placeholder="Search and select interviewer..."
            styles={{
              control: (base, state) => ({
                ...base,
                minHeight: 48,
                height: 48,
                fontSize: "1.1rem",
                backgroundColor: "#171717",
                borderColor: state.isFocused ? "#2563eb" : "#374151",
                boxShadow: state.isFocused ? "0 0 0 2px #2563eb55" : "none",
                color: "#ededed",
                cursor: "pointer",
                "&:hover": {
                  borderColor: "#2563eb",
                },
              }),
              menu: (base) => ({
                ...base,
                zIndex: 9999,
                backgroundColor: "#171717",
                color: "#ededed",
              }),
              option: (base, state) => ({
                ...base,
                backgroundColor: state.isSelected
                  ? "#2563eb"
                  : state.isFocused
                  ? "#374151"
                  : "#171717",
                color: state.isSelected
                  ? "#fff"
                  : state.isFocused
                  ? "#ededed"
                  : "#ededed",
                cursor: "pointer",
              }),
              input: (base) => ({
                ...base,
                color: "#ededed",
              }),
              placeholder: (base) => ({
                ...base,
                color: "#a3a3a3",
              }),
              singleValue: (base) => ({
                ...base,
                color: "#ededed",
              }),
              dropdownIndicator: (base, state) => ({
                ...base,
                color: state.isFocused ? "#2563eb" : "#a3a3a3",
                ":hover": {
                  color: "#2563eb",
                },
              }),
              indicatorSeparator: (base) => ({
                ...base,
                backgroundColor: "#374151",
              }),
              clearIndicator: (base) => ({
                ...base,
                color: "#a3a3a3",
                ":hover": {
                  color: "#ef4444",
                },
              }),
            }}
          />
        </div>
        {/* Always show Calendar URL field */}
        <div className="mb-4">
          <label className="block mb-2 text-sm">Calendar URL</label>
          {selectedInterviewer ? (
            (() => {
              const profile = interviewerProfiles[selectedInterviewer.value];
              if (profile?.calendarUrl) {
                return (
                  <input
                    type="url"
                    value={profile.calendarUrl}
                    readOnly
                    className="w-full px-4 py-3 bg-gray-900 border border-gray-700 rounded-lg text-gray-400 mb-1 cursor-not-allowed text-base h-14 focus:outline-none focus:ring-2 focus:ring-blue-700/40 transition-all duration-150"
                    style={{ fontSize: "1.1rem" }}
                    title="This interviewer's calendar URL is already set."
                  />
                );
              } else {
                return (
                  <input
                    type="url"
                    value={calendarUrls[selectedInterviewer.value] || ""}
                    onChange={(e) =>
                      setCalendarUrls((prev) => ({
                        ...prev,
                        [selectedInterviewer.value]: e.target.value,
                      }))
                    }
                    placeholder="Enter Calendar URL for this interviewer"
                    className="w-full px-4 py-3 bg-gray-900 border border-gray-700 rounded-lg text-white mb-1 text-base h-14 focus:outline-none focus:ring-2 focus:ring-blue-700/40 transition-all duration-150"
                    style={{ fontSize: "1.1rem" }}
                  />
                );
              }
            })()
          ) : (
            <input
              type="url"
              value=""
              readOnly
              className="w-full px-4 py-3 bg-gray-900 border border-gray-700 rounded-lg text-gray-400 mb-1 text-base h-14 opacity-60 focus:outline-none"
              style={{ fontSize: "1.1rem" }}
              placeholder="Select an interviewer to view or enter calendar URL"
            />
          )}
        </div>
        {error && <div className="mb-2 text-red-400">{error}</div>}
        <div className="flex justify-end space-x-2">
          <button
            onClick={onClose}
            className="px-4 py-2 bg-gray-700 text-white rounded hover:bg-gray-600 cursor-pointer"
            disabled={loading}
          >
            Cancel
          </button>
          <button
            onClick={handleSchedule}
            className={`px-4 py-2 bg-blue-600 text-white rounded hover:bg-blue-700 cursor-pointer flex items-center${
              !selectedInterviewer || loading
                ? " opacity-50 pointer-events-none"
                : ""
            }`}
            disabled={!selectedInterviewer || loading}
          >
            {loading ? (
              <>
                <svg
                  className="animate-spin -ml-1 mr-2 h-4 w-4 text-white"
                  xmlns="http://www.w3.org/2000/svg"
                  fill="none"
                  viewBox="0 0 24 24"
                >
                  <circle
                    className="opacity-25"
                    cx="12"
                    cy="12"
                    r="10"
                    stroke="currentColor"
                    strokeWidth="4"
                  ></circle>
                  <path
                    className="opacity-75"
                    fill="currentColor"
                    d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"
                  ></path>
                </svg>
                Scheduling...
              </>
            ) : (
              "Schedule Interview"
            )}
          </button>
        </div>
      </div>
    </>
  );
}
