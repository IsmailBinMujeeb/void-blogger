"use client";

import { OrbitingSpheres } from "@/components/loader";
import Profile, { IProfile } from "@/components/profile";
import axios from "axios";
import { useParams } from "next/navigation";
import { useEffect, useState } from "react";
import Sidebar from "@/components/sidebar";

interface ApiResponse<T> {
  success: boolean;
  message: string;
  data: T;
}

export default function UserPage() {
  const { id } = useParams<{ id: string }>();

  const [profile, setProfile] = useState<IProfile | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    const controller = new AbortController();

    const fetchUserProfile = async () => {
      try {
        setIsLoading(true);
        setError(null);
        setProfile(null);

        const response = await axios.get<ApiResponse<IProfile>>(
          `/api/user/${id}`,
          { signal: controller.signal },
        );

        const result = response.data;

        if (result.success) {
          setProfile(result.data);
        } else {
          setError(result.message);
        }
      } catch (error) {
        if (axios.isCancel(error)) return;

        console.error("Failed to fetch user profile:", error);
        setError("Failed to load user profile.");
      } finally {
        if (!controller.signal.aborted) {
          setIsLoading(false);
        }
      }
    };

    if (id) {
      fetchUserProfile();
    }

    return () => {
      controller.abort();
    };
  }, [id]);

  if (isLoading) {
    return (
      <div className="h-screen w-screen flex justify-center align-middle">
        <OrbitingSpheres size="lg" className="m-auto" />
      </div>
    );
  }

  if (error) {
    return <div>{error}</div>;
  }

  if (!profile) {
    return <div>User profile not found.</div>;
  }

  return (
    <Sidebar>
      <Profile props={{ profile }} />
    </Sidebar>
  );
}
