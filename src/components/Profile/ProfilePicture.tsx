import { Avatar, Box, IconButton, Menu, MenuItem } from "@mui/material";
import { useEffect, useState } from "react";
import DownloadIcon from '@mui/icons-material/Download';
import CloseIcon from '@mui/icons-material/Close';
import { supabase } from "../../supabase";

interface ProfilePictureProps {
    onUserUpdate?: (updatedUser: any) => void;
    loggedInUser?: any;
}

const profilePicture = ({ loggedInUser, onUserUpdate }: ProfilePictureProps) => {
    const [anchorEl, setAnchorEl] = useState<null | HTMLElement>(null);
    const [photo, setPhoto] = useState("/user.jpg");
    const [openModal, setOpenModal] = useState(false);
    const [loading, setLoading] = useState(false);
    const [error, setError] = useState(null);
    const userId = loggedInUser?.id;

    const openMenu = (event: React.MouseEvent<HTMLDivElement>) => {
        setAnchorEl(event.currentTarget);
    };

    const closeMenu = () => {
        setAnchorEl(null);
    };

    const handlePhotoChange = async (e: React.ChangeEvent<HTMLInputElement>) => {
        closeMenu();
        try {
            const file = e.target.files?.[0];
            if (!file) return;

            const { data: { user }, error: userErr } = await supabase.auth.getUser();
            if (userErr || !user) throw new Error("Not logged in");

            const userId = user.id;
            const fileExt = file.name.split('.').pop();
            const filePath = `${userId}/avatar.${fileExt}`;

            const { data: existingFiles } = await supabase.storage
                .from("avatars")
                .list(userId);

            if (existingFiles && existingFiles.length > 0) {
                const filesToDelete = existingFiles.map((f) => `${userId}/${f.name}`);
                await supabase.storage.from("avatars").remove(filesToDelete);
            }

            const { error: uploadErr } = await supabase.storage
                .from("avatars")
                .upload(filePath, file, {
                    cacheControl: "0",
                    upsert: true,
                });

            if (uploadErr) throw uploadErr;

            const { data } = supabase.storage.from("avatars").getPublicUrl(filePath);
            const publicUrl = `${data.publicUrl}?t=${new Date().getTime()}`;

            const { error: updateErr } = await supabase
                .from("profiles")
                .update({ avatar: publicUrl })
                .eq("id", userId);

            if (updateErr) throw updateErr;

            console.log("Avatar updated successfully:", publicUrl);
            loadPhoto();

        } catch (err: any) {
            console.error("Avatar upload failed:", err.message || err);
            alert("Failed to upload avatar: " + (err.message || "Unknown error"));
        }
    };

    const handleViewPhoto = () => {
        setOpenModal(true);
        closeMenu();
    };

    const handleDownload = () => {
        const link = document.createElement('a');
        link.href = photo;
        link.download = 'profile-photo';
        link.click();
    };

    const loadPhoto = async () => {
        if (!userId) return;

        try {
            setLoading(true);
            setError(null);

            const { data, error } = await supabase
                .from("profiles")
                .select("avatar")
                .eq("id", userId)
                .single();

            if (error) {
                console.error("Failed to fetch user photo:", error);
                return;
            }

            if (data?.avatar) {
                const timestampedUrl = `${data.avatar}?t=${new Date().getTime()}`;
                setPhoto(timestampedUrl);
            }

        } catch (err: any) {
            console.error("Unexpected error fetching photo:", err);
            setError(err.message || "Something went wrong");
        } finally {
            setLoading(false);
        }
    };

    useEffect(() => {
        if (userId) {
            loadPhoto();
        }
    }, [userId]);


    return (
        <>
            <Box onClick={openMenu} sx={{ cursor: "pointer", width: "fit-content", ml: 8 }}>
                <Avatar
                    src={photo}
                    sx={{
                        ml: 0,
                        width: 250,
                        height: 250,
                        border: "3px solid white",
                        boxShadow: "0 4px 10px rgba(0,0,0,0.2)"
                    }}
                />
            </Box>

            <Menu
                anchorEl={anchorEl}
                open={Boolean(anchorEl)}
                onClose={closeMenu}
                anchorOrigin={{
                    vertical: "bottom",
                    horizontal: "right",
                }}
                transformOrigin={{
                    vertical: "top",
                    horizontal: "right",
                }}
                PaperProps={{
                    sx: {
                        mt: -6,
                        ml: 6,
                        borderRadius: 2,
                        boxShadow: "0 4px 20px rgba(0,0,0,0.25)"
                    }
                }}
            >
                <MenuItem onClick={handleViewPhoto}>View Photo</MenuItem>
                <MenuItem >
                    <label htmlFor="upload-photo" style={{ cursor: "pointer", width: "100%" }}>
                        Update Photo
                    </label>
                    <input
                        id="upload-photo"
                        type="file"
                        accept="image/*"
                        style={{ display: "none" }}
                        onChange={handlePhotoChange}
                    />
                </MenuItem>
            </Menu>

            {openModal && (
                <Box
                    sx={{
                        position: 'fixed',
                        top: 0,
                        left: 0,
                        width: '100vw',
                        height: '100vh',
                        bgcolor: 'rgba(0,0,0,0.95)',
                        display: 'flex',
                        justifyContent: 'center',
                        alignItems: 'center',
                        zIndex: 1300,
                    }}
                >
                    <img
                        src={photo}
                        alt="Profile"
                        style={{ maxWidth: '100%', maxHeight: '100%', objectFit: 'contain' }}
                    />
                    <Box sx={{ position: 'absolute', top: 16, right: 16, display: 'flex', gap: 1 }}>
                        <IconButton onClick={handleDownload} sx={{ color: 'white' }}>
                            <DownloadIcon />
                        </IconButton>
                        <IconButton onClick={() => setOpenModal(false)} sx={{ color: 'white' }}>
                            <CloseIcon />
                        </IconButton>
                    </Box>
                </Box>
            )}
        </>
    );
}
export default profilePicture;