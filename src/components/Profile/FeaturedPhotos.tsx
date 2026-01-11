import { Box, Button, IconButton, Typography, Dialog, Stack } from "@mui/material";
import AddIcon from "@mui/icons-material/Add";
import EditIcon from "@mui/icons-material/Edit";
import CloseIcon from "@mui/icons-material/Close";
import DownloadIcon from "@mui/icons-material/Download";
import InsertPhotoIcon from "@mui/icons-material/InsertPhoto";
import { useNavigate } from "react-router-dom";
import { useEffect, useState } from "react";
import { supabase } from "../../supabase";

export const FeaturedPhotos = ({ loggedInUser, letEdit }: any) => {

  const navigate = useNavigate();
  const USER_ID = loggedInUser?.id;
  const [photos, setPhotos] = useState<(string | null)[]>([null, null, null]);
  const [isEditing, setIsEditing] = useState(false);
  const [selectedPhoto, setSelectedPhoto] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);

  const handleFileChange = async (
    e: React.ChangeEvent<HTMLInputElement>,
    index: number
  ) => {
    const file = e.target.files?.[0];
    if (!file || !USER_ID) return;

    const slot = index + 1;
    const fileExt = file.name.split('.').pop();
    const filePath = `${USER_ID}/${slot}/photo.${fileExt}`;

    try {
      setLoading(true);

      const { data: existingFiles } = await supabase.storage
        .from("featured_photos")
        .list(`${USER_ID}/${slot}`);

      if (existingFiles && existingFiles.length > 0) {
        const filesToDelete = existingFiles.map((f) => `${USER_ID}/${slot}/${f.name}`);
        await supabase.storage.from("featured_photos").remove(filesToDelete);
      }

      const { error: uploadErr } = await supabase.storage
        .from("featured_photos")
        .upload(filePath, file, {
          cacheControl: "0",
          upsert: true,
        });

      if (uploadErr) throw uploadErr;

      const { data: urlData } = supabase.storage
        .from("featured_photos")
        .getPublicUrl(filePath);

      const publicUrl = `${urlData.publicUrl}?t=${new Date().getTime()}`;

      const updatedPhotos = [...photos];
      updatedPhotos[index] = publicUrl;
      setPhotos(updatedPhotos);

      await saveFeaturedPhotos(USER_ID, updatedPhotos);

      console.log(`Slot ${slot} updated successfully`);
    } catch (err: any) {
      console.error("Failed to process featured photo", err.message);
    } finally {
      setLoading(false);
    }
  };

  const saveFeaturedPhotos = async (userId: string, slots: (string | null)[]) => {
    const { data, error } = await supabase
      .from("profiles")
      .update({
        featured_photos: slots
      })
      .eq("id", userId);

    if (error) throw error;
    return data;
  };

  const handlePhotoClick = (src: string | null) => {
    if (!isEditing && src) {
      setSelectedPhoto(src);
    }
  };

  const downloadImage = () => {
    if (selectedPhoto) {
      const link = document.createElement("a");
      link.href = selectedPhoto;
      link.download = "featured-photo.jpg";
      link.click();
    }
  };

  const getFeaturedPhotos = async (userId: string): Promise<(string | null)[]> => {
    try {
      const { data, error } = await supabase
        .from("profiles")
        .select("featured_photos")
        .eq("id", userId)
        .maybeSingle();

      if (error) throw error;

      let dbValue = data?.featured_photos;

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
      const slots = await getFeaturedPhotos(USER_ID);
      console.log("Photos loaded from DB:", slots);
      setPhotos(slots);
      setLoading(false);
    };

    load();
  }, [USER_ID]);

  return (
    <>
      <Box sx={{ background: "#fff", maxWidth: 600, mx: "auto", display: "flex", alignItems: "center", justifyContent: "space-between" }}>
        <Box sx={{ display: "flex", alignItems: "center", gap: 1 }}>
          <Typography sx={{ fontSize: 16, fontWeight: 700, color: "#050505" }}>Featured Photos</Typography>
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
        <Button onClick={() => navigate(`/photos/${USER_ID}`)} sx={{ textTransform: "none", fontWeight: 600, color: "#1877f2" }}>
          See all photos
        </Button>
      </Box>

      <Box sx={{ display: "flex", gap: 2, width: "100%", height: 200, mt: 2 }}>
        {photos.map((src, i) => (
          <Box
            key={i}
            component={isEditing ? "label" : "div"}
            onClick={() => handlePhotoClick(src)}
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
            }}
          >
            {src ? (
              <img
                src={src}
                alt=""
                style={{ width: "100%", height: "100%", objectFit: "cover", opacity: isEditing ? 0.5 : 1 }}
              />
            ) : (
              <InsertPhotoIcon sx={{ color: "#bcc0c4", fontSize: 40 }} />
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
                <input type="file" accept="image/*" hidden onChange={(e) => handleFileChange(e, i)} />
              </>
            )}
          </Box>
        ))}
      </Box>

      <Dialog
        fullScreen
        open={!!selectedPhoto}
        onClose={() => setSelectedPhoto(null)}
        PaperProps={{ sx: { backgroundColor: "black", display: "flex", justifyContent: "center", alignItems: "center" } }}
      >
        <Stack direction="row" spacing={1} sx={{ position: "absolute", top: 16, right: 16, zIndex: 10 }}>
          <IconButton onClick={downloadImage} sx={{ color: "white", backgroundColor: "rgba(255,255,255,0.1)" }}>
            <DownloadIcon />
          </IconButton>
          <IconButton onClick={() => setSelectedPhoto(null)} sx={{ color: "white", backgroundColor: "rgba(255,255,255,0.1)" }}>
            <CloseIcon />
          </IconButton>
        </Stack>

        {selectedPhoto && (
          <img src={selectedPhoto} alt="Preview" style={{ maxWidth: "100%", maxHeight: "100%", objectFit: "contain" }} />
        )}
      </Dialog>
    </>
  );
};