import { Box, Button, Dialog, IconButton, ImageList, ImageListItem, Stack, Typography } from "@mui/material";
import { useNavigate } from "react-router-dom";
import EditIcon from "@mui/icons-material/Edit";
import CloseIcon from "@mui/icons-material/Close";
import DownloadIcon from "@mui/icons-material/Download";
import { useEffect, useState } from "react";
import AddIcon from "@mui/icons-material/Add";
import { supabase } from "../../supabase";
import VideoLibraryIcon from '@mui/icons-material/VideoLibrary';
import PlayCircleOutlineIcon from '@mui/icons-material/PlayCircleOutline';


const FeaturedReals = ({ loggedInUser, letEdit }: any) => {

  const navigate = useNavigate();
  const USER_ID = loggedInUser?.id;
  const [reels, setReels] = useState<(string | null)[]>([null, null, null]);
  const [isEditing, setIsEditing] = useState(false);
  const [selectedReel, setSelectedReel] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);

  const handleFileChange = async (
    e: React.ChangeEvent<HTMLInputElement>,
    index: number
  ) => {
    const file = e.target.files?.[0];
    if (!file || !USER_ID) return;

    // VALIDATION: Size (200MB = 200 * 1024 * 1024 bytes)
    const MAX_SIZE = 200 * 1024 * 1024;
    if (file.size > MAX_SIZE) {
      alert("Video is too large. Max size is 200MB.");
      return;
    }

    try {
      setLoading(true);

      // VALIDATION: Duration (Max 10 minutes = 600 seconds)
      const duration = await new Promise<number>((resolve, reject) => {
        const video = document.createElement('video');
        video.preload = 'metadata';
        video.onloadedmetadata = () => {
          window.URL.revokeObjectURL(video.src);
          resolve(video.duration);
        };
        video.onerror = () => reject("Failed to load video metadata");
        video.src = URL.createObjectURL(file);
      });

      if (duration > 600) {
        alert("Video is too long. Max duration is 10 minutes.");
        setLoading(false);
        return;
      }

      const slot = index + 1;
      const fileExt = file.name.split('.').pop();
      const filePath = `${USER_ID}/${slot}/reel.${fileExt}`;

      const { data: existingFiles } = await supabase.storage
        .from("featured_reels")
        .list(`${USER_ID}/${slot}`);

      if (existingFiles && existingFiles.length > 0) {
        const filesToDelete = existingFiles.map((f) => `${USER_ID}/${slot}/${f.name}`);
        await supabase.storage.from("featured_reels").remove(filesToDelete);
      }

      const { error: uploadErr } = await supabase.storage
        .from("featured_reels")
        .upload(filePath, file, {
          cacheControl: "0",
          upsert: true,
        });

      if (uploadErr) throw uploadErr;

      const { data: urlData } = supabase.storage
        .from("featured_reels")
        .getPublicUrl(filePath);

      const publicUrl = `${urlData.publicUrl}?t=${new Date().getTime()}`;

      const updatedReels = [...reels];
      updatedReels[index] = publicUrl;
      setReels(updatedReels);

      await saveFeaturedReels(USER_ID, updatedReels);

      console.log(`Reel Slot ${slot} updated successfully`);
    } catch (err: any) {
      console.error("Failed to process featured reel", err.message || err);
      alert(err.message || "Error processing video");
    } finally {
      setLoading(false);
    }
  };

  const saveFeaturedReels = async (userId: string, slots: (string | null)[]) => {
    const { data, error } = await supabase
      .from("profiles")
      .update({ featured_reels: slots })
      .eq("id", userId);

    if (error) throw error;
    return data;
  };

  const handleReelClick = (src: string | null) => {
    if (!isEditing && src) {
      setSelectedReel(src);
    }
  };

  const downloadReel = () => {
    if (selectedReel) {
      const link = document.createElement("a");
      link.href = selectedReel;
      link.download = "featured-reel.mp4";
      link.click();
    }
  };

  const getFeaturedReels = async (userId: string): Promise<(string | null)[]> => {
    try {
      const { data, error } = await supabase
        .from("profiles")
        .select("featured_reels")
        .eq("id", userId)
        .maybeSingle();

      if (error) throw error;

      let dbValue = data?.featured_reels;

      if (typeof dbValue === 'string') {
        try {
          dbValue = JSON.parse(dbValue);
        } catch {
          dbValue = [];
        }
      }

      const photoArray = Array.isArray(dbValue) ? dbValue : [];

      return [
        photoArray[0] || null,
        photoArray[1] || null,
        photoArray[2] || null
      ];
    } catch (err) {
      console.error("Fetch failed", err);
      return [null, null, null];
    }
  };

  useEffect(() => {
    const load = async () => {
      if (!USER_ID) {
        console.log("No USER_ID found, skipping load");
        return;
      }

      setLoading(true);
      const slots = await getFeaturedReels(USER_ID);
      console.log("Reels loaded from DB:", slots);
      setReels(slots);
      setLoading(false);
    };

    load();
  }, [USER_ID]);

  return (
    <>
      <Box sx={{ background: "#fff", maxWidth: 600, mx: "auto", display: "flex", alignItems: "center", justifyContent: "space-between" }}>
        <Box sx={{ display: "flex", alignItems: "center", gap: 1 }}>
          <Typography sx={{ fontSize: 16, fontWeight: 700, color: "#050505" }}>Featured Reels</Typography>
          {letEdit && (
            <IconButton
              size="small"
              onClick={() => setIsEditing(!isEditing)}
              sx={{ backgroundColor: isEditing ? "#e7f3ff" : "transparent", color: isEditing ? "#1877f2" : "inherit" }}
            >
              <EditIcon sx={{ fontSize: 16 }} />
            </IconButton>
          )}

        </Box>
        <Button onClick={() => navigate(`/reels/${USER_ID}`)} sx={{ textTransform: "none", fontWeight: 600, color: "#1877f2" }}>
          See all reels
        </Button>
      </Box>

      <Box sx={{ display: "flex", gap: 2, width: "100%", height: 200, mt: 2 }}>
        {reels.map((src, i) => (
          <Box
            key={i}
            component={isEditing ? "label" : "div"}
            onClick={() => !isEditing && src && handleReelClick(src)}
            sx={{
              flex: 1,
              height: "100%",
              borderRadius: 3,
              overflow: "hidden",
              background: "#f0f2f5",
              position: "relative",
              display: "flex",
              justifyContent: "center",
              alignItems: "center",
              border: isEditing ? "2px dashed #1877f2" : "1px solid #e4e6eb",
              cursor: (isEditing || src) ? "pointer" : "default",
              transition: "0.2s",
              "&:hover": {
                filter: (src && !isEditing) ? "brightness(0.9)" : "none"
              }
            }}
          >
            {src ? (
              <video
                src={`${src}#t=0.1`}
                style={{
                  width: "100%",
                  height: "100%",
                  objectFit: "cover",
                  opacity: isEditing ? 0.5 : 1
                }}
                muted
                playsInline
                preload="metadata"
              />
            ) : (
              <VideoLibraryIcon sx={{ color: "#bcc0c4", fontSize: 40 }} />
            )}

            {!isEditing && src && (
              <PlayCircleOutlineIcon
                sx={{
                  position: "absolute",
                  color: "white",
                  fontSize: 50,
                  filter: "drop-shadow(0px 0px 8px rgba(0,0,0,0.5))"
                }}
              />
            )}

            {isEditing && (
              <>
                <IconButton
                  component="span"
                  sx={{
                    position: "absolute",
                    background: "white",
                    boxShadow: 2,
                    pointerEvents: "none",
                    "&:hover": { background: "#f0f2f5" }
                  }}
                >
                  <AddIcon color="primary" />
                </IconButton>
                <input
                  type="file"
                  accept="video/*"
                  hidden
                  onChange={(e) => handleFileChange(e, i)}
                />
              </>
            )}
          </Box>
        ))}
      </Box>

      <Dialog
        fullScreen
        open={!!selectedReel}
        onClose={() => setSelectedReel(null)}
        PaperProps={{
          sx: {
            backgroundColor: "black",
            display: "flex",
            justifyContent: "center",
            alignItems: "center"
          }
        }}
      >
        <Stack direction="row" spacing={1} sx={{ position: "absolute", top: 16, right: 16, zIndex: 10 }}>
          <IconButton
            onClick={downloadReel}
            sx={{ color: "white", backgroundColor: "rgba(255,255,255,0.2)", "&:hover": { backgroundColor: "rgba(255,255,255,0.3)" } }}
          >
            <DownloadIcon />
          </IconButton>
          <IconButton
            onClick={() => setSelectedReel(null)}
            sx={{ color: "white", backgroundColor: "rgba(255,255,255,0.2)", "&:hover": { backgroundColor: "rgba(255,255,255,0.3)" } }}
          >
            <CloseIcon />
          </IconButton>
        </Stack>

        {selectedReel && (
          <Box sx={{ width: "100%", height: "100%", display: "flex", justifyContent: "center", alignItems: "center" }}>
            <video
              src={selectedReel}
              controls
              autoPlay
              style={{
                maxWidth: "100%",
                maxHeight: "100vh",
                outline: "none",
                boxShadow: "0px 0px 20px rgba(0,0,0,0.5)"
              }}
            >
              Your browser does not support the video tag.
            </video>
          </Box>
        )}
      </Dialog>
    </>
  );
};
export default FeaturedReals;
