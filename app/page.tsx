"use client";
import React, { useState } from "react";
import axios from "axios";
import { saveAs } from "file-saver";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { Alert, AlertDescription } from "@/components/ui/alert";
import { Download, Search, Film } from "lucide-react";

interface UserProfile {
  username: string;
  title: string;
  bio: string;
  profilePictureUrl: string;
  videos: Video[];
}

interface Video {
  id: string;
  url: string;
  thumbnail: string;
  duration: number | null;
}

export default function Home() {
  const [username, setUsername] = useState("");
  const [userProfile, setUserProfile] = useState<UserProfile | null>(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    setError("");
    setSuccess("");
    try {
      const response = await axios.post<UserProfile>(
        `${process.env.NEXT_PUBLIC_API_URL}/scrape`,
        {
          username,
        }
      );
      setUserProfile(response.data);
      setSuccess(`Successfully scraped ${response.data.videos.length} videos!`);
    } catch (error) {
      if (axios.isAxiosError(error)) {
        console.log(error.response?.data);
        setError(
          error.response?.data.message ||
            "An error occurred while fetching videos. Please try again."
        );
      } else {
        setError("An error occurred while fetching videos. Please try again.");
      }
    }
    setLoading(false);
  };

  const handleDownload = async (video: Video) => {
    try {
      const response = await axios.get(
        `${process.env.NEXT_PUBLIC_API_URL}/download?url=${encodeURIComponent(
          video.url
        )}`,
        {
          responseType: "blob",
        }
      );
      const blob = new Blob([response.data], { type: "video/mp4" });
      saveAs(blob, `${video.id}.mp4`);
      setSuccess("Video downloaded successfully!");
    } catch (error) {
      setError("Error downloading video. Please try again.");
    }
  };

  const handleDownloadAll = async () => {
    try {
      setLoading(true);
      const response = await axios.post(
        `${process.env.NEXT_PUBLIC_API_URL}/download-all`,
        { videos: userProfile?.videos },
        {
          responseType: "blob",
        }
      );
      const blob = new Blob([response.data], { type: "application/zip" });
      saveAs(blob, "snapchat_videos.zip");
      setSuccess("All videos downloaded successfully!");
    } catch (error) {
      setError("Error downloading all videos. Please try again.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-background py-12 px-4 sm:px-6 lg:px-8">
      <div className="max-w-7xl mx-auto">
        <div className="text-center">
          <h1 className="text-4xl font-bold text-foreground mb-4">
            Snapchat Video Scraper
          </h1>
          <p className="text-xl text-muted-foreground mb-8">
            Enter a Snapchat username to scrape and download their public videos
          </p>
        </div>

        <form onSubmit={handleSubmit} className="flex justify-center mb-8">
          <div className="flex w-full max-w-md">
            <Input
              type="text"
              value={username}
              onChange={(e) => setUsername(e.target.value)}
              placeholder="Enter Snapchat username"
              className="rounded-r-none"
            />
            <Button type="submit" className="rounded-l-none" disabled={loading}>
              {loading ? (
                <div className="animate-spin rounded-full h-5 w-5 border-b-2 border-white"></div>
              ) : (
                <Search className="w-5 h-5 mr-2" />
              )}
              Scrape
            </Button>
          </div>
        </form>

        {error && (
          <Alert variant="destructive" className="mb-4">
            <AlertDescription>{error}</AlertDescription>
          </Alert>
        )}

        {success && (
          <Alert className="mb-4">
            <AlertDescription>{success}</AlertDescription>
          </Alert>
        )}

        {userProfile && (
          <div className="mb-8">
            <Card className="mb-8">
              <CardContent className="p-4 flex items-center">
                <img
                  src={userProfile.profilePictureUrl}
                  alt="Profile picture"
                  className="w-24 h-24 rounded-full mr-4"
                />
                <div>
                  <h2 className="text-2xl font-bold">{userProfile.username}</h2>
                  <p className="text-lg text-muted-foreground">
                    {userProfile.title}
                  </p>
                  <p className="text-sm text-muted-foreground">
                    {userProfile.bio}
                  </p>
                </div>
              </CardContent>
            </Card>

            <Button
              onClick={handleDownloadAll}
              className="mb-4"
              disabled={loading}
            >
              <Download className="w-5 h-5 mr-2" />
              Download All Videos
            </Button>
            <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-4">
              {userProfile.videos.map((video) => (
                <Card key={video.id}>
                  <CardContent className="p-4">
                    <img
                      src={video.thumbnail}
                      alt="Video thumbnail"
                      className="w-full aspect-[9/16] object-cover mb-4 rounded"
                    />
                    <p className="text-sm text-muted-foreground mb-2">
                      Duration:{" "}
                      {video.duration
                        ? `${(video.duration / 1000).toFixed(1)}s`
                        : "N/A"}
                    </p>
                    <Button
                      onClick={() => handleDownload(video)}
                      variant="outline"
                      className="w-full"
                    >
                      <Film className="w-5 h-5 mr-2" />
                      Download
                    </Button>
                  </CardContent>
                </Card>
              ))}
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
