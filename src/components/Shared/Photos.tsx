import { Box, Button, Card, Dialog, Menu, MenuItem, Typography } from "@mui/material";
import { useEffect, useRef, useState } from "react";
import CloseIcon from "@mui/icons-material/Close";
import DownloadIcon from "@mui/icons-material/Download";
import { IconButton } from "@mui/material";
import MoreVertIcon from "@mui/icons-material/MoreVert";
import { supabase } from "../../supabase";
import { useParams } from "react-router-dom";
import useSupabaseUser from "../../components/Utils/useSupabaseUser";

const Photos = () => {
  const loggedInUser = useSupabaseUser();
  const { userProfileId } = useParams();
  const isOwnProfile = userProfileId === loggedInUser?.id;
  const [open, setOpen] = useState(false);
  const [activePhoto, setActivePhoto] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);

  const inputRef = useRef<HTMLInputElement>(null);
  const [photos, setPhotos] = useState<any[]>([]);
  const [menuAnchor, setMenuAnchor] = useState<null | HTMLElement>(null);
  const [menuPhoto, setMenuPhoto] = useState<any>(null);

  const loadPhotos = async () => {
    try {
      const { data, error } = await supabase
        .from("media")
        .select("*")
        .eq("user_id", userProfileId)
        .eq("type", "image")
        .order("created_at", { ascending: false });

      if (error) throw error;

      setPhotos(data);
    } catch (err) {
      console.error("Failed to load photos", err);
    }
  };

  const handleImageChange = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const files = Array.from(e.target.files || []);
    if (!files.length) return;

    try {
      for (const file of files) {
        const fileExt = file.name.split(".").pop();
        const fileName = `${crypto.randomUUID()}.${fileExt}`;
        const filePath = `${userProfileId}/${fileName}`;

        const { error: uploadError } = await supabase.storage
          .from("media")
          .upload(filePath, file);

        if (uploadError) throw uploadError;

        const { data } = supabase.storage
          .from("media")
          .getPublicUrl(filePath);

        const fullUrl = `${data.publicUrl}?t=${Date.now()}`;

        const { error: insertError } = await supabase
          .from("media")
          .insert({
            user_id: userProfileId,
            type: "image",
            file_path: filePath,
            public_url: fullUrl,
          });

        if (insertError) throw insertError;
      }

      loadPhotos();
    } catch (err) {
      console.error("Upload failed", err);
    }
  };

  useEffect(() => {
    loadPhotos();
  }, [userProfileId]);

  return (
    <>
      <Card sx={{ mt: 2, p: 2, borderRadius: 2, boxShadow: "0 1px 2px rgba(0,0,0,0.08)", border: "1px solid #ffffffff" }}>
        <Box sx={{ display: "flex", alignItems: "center", justifyContent: "space-between", mb: 1 }}>
          <Typography color="text.primary">Photos</Typography>
          {isOwnProfile && (
            <Button
              variant="text"
              size="small"
              disableRipple
              onClick={() => inputRef.current?.click()}
              sx={{
                textTransform: "none",
                fontWeight: 600,
                color: "#1877f2",
                minWidth: "auto",
                borderRadius: 2,
                px: 0,
                padding: 1,

                "&:hover": {
                  backgroundColor: "#F2F2F2 !important",
                  color: "#0062e2ff !important",
                },
              }}
            >
              Add photos
            </Button>
          )}

          <input
            ref={inputRef}
            type="file"
            accept="image/*"
            multiple
            hidden
            onChange={handleImageChange}
          />
        </Box>

        <Box
          sx={{
            display: "grid",
            gridTemplateColumns: {
              xs: "repeat(3, 1fr)",
              sm: "repeat(4, 1fr)",
              md: "repeat(5, 1fr)",
            },
            gap: 1,
          }}
        >

          {photos.map((src, i) => (
            <Box
              key={i}
              sx={{
                position: "relative",
                width: "100%",
                aspectRatio: "1 / 1",
                borderRadius: 2,
                overflow: "hidden",
                cursor: "pointer",
              }}
              onClick={() => {
                setActivePhoto(src?.public_url);
                setOpen(true);
              }}
            >
              <img
                src={src?.public_url}
                alt=""
                loading="lazy"
                style={{
                  width: "100%",
                  height: "100%",
                  objectFit: "cover",
                  display: "block",
                }}
              />

              <IconButton
                onClick={(e) => {
                  e.stopPropagation();
                  setMenuAnchor(e.currentTarget);
                  setMenuPhoto(src);
                }}
                sx={{
                  position: "absolute",
                  top: 6,
                  right: 6,
                  backgroundColor: "rgba(0,0,0,0.6)",
                  "&:hover": { backgroundColor: "rgba(0,0,0,0.8)" },
                  color: "white",
                  width: 32,
                  height: 32,
                }}
              >
                <MoreVertIcon fontSize="small" />
              </IconButton>
            </Box>
          ))}

          <Menu
            open={Boolean(menuAnchor)}
            anchorEl={menuAnchor}
            onClose={() => setMenuAnchor(null)}
          >
            <MenuItem
              component="a"
              href={menuPhoto?.public_url}
              download
            >
              Download
            </MenuItem>

            <MenuItem
              onClick={async () => {
                if (!menuPhoto) return;

                try {
                  const { error: storageError } = await supabase.storage
                    .from("media")
                    .remove([menuPhoto.file_path]);

                  if (storageError) throw storageError;

                  const { error: dbError } = await supabase
                    .from("media")
                    .delete()
                    .eq("id", menuPhoto.id);

                  if (dbError) throw dbError;

                  setPhotos((prev) => prev.filter((p) => p.id !== menuPhoto.id));
                  setMenuAnchor(null);
                } catch (err) {
                  console.error("Delete failed", err);
                }
              }}
              sx={{ color: "red" }}
            >
              Delete
            </MenuItem>
          </Menu>

          <Dialog
            open={open}
            onClose={() => setOpen(false)}
            fullScreen
            PaperProps={{
              sx: {
                backgroundColor: "rgba(0,0,0,0.9)",
                display: "flex",
                alignItems: "center",
                justifyContent: "center",
                position: "relative",
              },
            }}
          >
            <Box
              sx={{
                position: "absolute",
                top: 12,
                right: 12,
                display: "flex",
                gap: 1.5,
              }}
            >
              <IconButton
                component="a"
                href={activePhoto || ""}
                download
                sx={{
                  background: "rgba(255,255,255,0.15)",
                  color: "white",
                  "&:hover": { background: "rgba(255,255,255,0.3)" },
                }}
              >
                <DownloadIcon />
              </IconButton>

              <IconButton
                onClick={() => setOpen(false)}
                sx={{
                  background: "rgba(255,255,255,0.15)",
                  color: "white",
                  "&:hover": { background: "rgba(255,255,255,0.3)" },
                }}
              >
                <CloseIcon />
              </IconButton>
            </Box>

            <Box
              component="img"
              src={activePhoto || ""}
              sx={{
                maxWidth: "95%",
                maxHeight: "95%",
                borderRadius: 2,
                objectFit: "contain",
              }}
            />
          </Dialog>
        </Box>
      </Card>
    </>
  )
}

export default Photos;