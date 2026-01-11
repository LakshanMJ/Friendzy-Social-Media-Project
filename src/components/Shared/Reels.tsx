import { Box, Button, Card, Typography, IconButton, Menu, MenuItem } from "@mui/material";
import { useEffect, useRef, useState } from "react";
import PlayArrowIcon from "@mui/icons-material/PlayArrow";
import OpenInFullIcon from "@mui/icons-material/OpenInFull";
import DownloadIcon from "@mui/icons-material/Download";
import CloseIcon from "@mui/icons-material/Close";
import MoreVertIcon from "@mui/icons-material/MoreVert";
import { supabase } from "../../supabase";
import PauseIcon from '@mui/icons-material/Pause';
import { useParams } from "react-router-dom";
import useSupabaseUser from "../../components/Utils/useSupabaseUser";

const Reels = () => {

    const loggedInUser = useSupabaseUser();
    const { userProfileId } = useParams();
    const isOwnProfile = userProfileId === loggedInUser?.id;

    const inputRef = useRef<HTMLInputElement>(null);
    const videoRefs = useRef<(HTMLVideoElement | null)[]>([]);
    const [reels, setReels] = useState<any>([]);
    const [activeReel, setActiveReel] = useState<any>(null);
    const [open, setOpen] = useState(false);
    const [openModal, setOpenModal] = useState(false);
    const [menuAnchor, setMenuAnchor] = useState<null | HTMLElement>(null);
    const [selectedReel, setSelectedReel] = useState<any>(null);
    const [playingIndex, setPlayingIndex] = useState<number | null>(null);


    const handleReelChange = async (e: React.ChangeEvent<HTMLInputElement>) => {
        const files = Array.from(e.target.files || []) as File[];
        if (!files.length || !userProfileId) return;

        const MAX_SIZE_MB = 300;
        const MAX_DURATION_SEC = 60 * 60;

        const checkDuration = (file: File) =>
            new Promise<boolean>((resolve) => {
                const video = document.createElement("video");
                video.preload = "metadata";
                video.onloadedmetadata = () => {
                    URL.revokeObjectURL(video.src);
                    resolve(video.duration <= MAX_DURATION_SEC);
                };
                video.src = URL.createObjectURL(file);
            });

        const validFiles: File[] = [];

        for (const file of files) {
            const sizeMB = file.size / (1024 * 1024);
            if (sizeMB > MAX_SIZE_MB) {
                alert(`${file.name} is larger than 300MB`);
                continue;
            }

            const ok = await checkDuration(file);
            if (!ok) {
                alert(`${file.name} is longer than 1 hour`);
                continue;
            }

            validFiles.push(file);
        }

        if (!validFiles.length) return;

        try {
            for (const file of validFiles) {
                const ext = file.name.split(".").pop();
                const name = `${crypto.randomUUID()}.${ext}`;
                const path = `${userProfileId}/reels/${name}`;

                const { error: uploadError } = await supabase.storage
                    .from("media")
                    .upload(path, file, {
                        cacheControl: "3600",
                        upsert: false,
                        contentType: file.type,
                    });

                if (uploadError) throw uploadError;

                const { data } = supabase.storage.from("media").getPublicUrl(path);
                const publicUrl = `${data.publicUrl}?t=${Date.now()}`;

                const { error: insertError } = await supabase
                    .from("media")
                    .insert({
                        user_id: userProfileId,
                        type: "video",
                        file_path: path,
                        public_url: publicUrl,
                    });

                if (insertError) throw insertError;
            }

            loadReels();
        } catch (err) {
            console.error("Upload failed", err);
            alert("Failed to upload reel");
        }
    };

    const handlePlayPause = (index: number) => {
        videoRefs.current.forEach((video, i) => {
            if (!video) return;

            if (i === index) {
                if (video.paused) {
                    video.play();
                    setPlayingIndex(index);
                } else {
                    video.pause();
                    setPlayingIndex(null);
                }
            } else {
                video.pause();
            }
        });
    };

    const handleMenuOpen = (event: React.MouseEvent<HTMLElement>, reel: any) => {
        setMenuAnchor(event.currentTarget);
        setSelectedReel(reel);
    };

    const handleMenuClose = () => {
        setMenuAnchor(null);
        setSelectedReel(null);
    };

    const handleDelete = () => {
        alert(`Delete reel: ${selectedReel?.id}`);
        handleMenuClose();
    };

    const handleDownload = async () => {
        if (!selectedReel) return;

        try {
            const response = await fetch(selectedReel.public_url);
            const blob = await response.blob();

            const url = window.URL.createObjectURL(blob);
            const link = document.createElement("a");
            link.href = url;
            link.download = `reel-${selectedReel.id}.mp4`;
            document.body.appendChild(link);
            link.click();
            document.body.removeChild(link);
            window.URL.revokeObjectURL(url);

            handleMenuClose();
        } catch (err) {
            console.error("Download failed", err);
            alert("Failed to download reel");
        }
    };

    const loadReels = async () => {
        if (!userProfileId) return;

        try {
            const { data, error } = await supabase
                .from("media")
                .select("*")
                .eq("user_id", userProfileId)
                .eq("type", "video")
                .order("created_at", { ascending: false });

            if (error) throw error;

            setReels(data);
        } catch (err) {
            console.error("Failed to load reels", err);
        }
    };

    useEffect(() => {
        loadReels();
    }, [userProfileId]);

    return (
        <>
            <Card sx={{ mt: 2, p: 2, borderRadius: 2, boxShadow: "0 1px 2px rgba(0,0,0,0.08)", border: "1px solid #ffffffff" }}>
                <Box sx={{ display: "flex", alignItems: "center", justifyContent: "space-between", mb: 1 }}>
                    <Typography color="text.primary">Reels</Typography>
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
                            Add Reels
                        </Button>
                    )}

                    <input
                        ref={inputRef}
                        type="file"
                        accept="video/*"
                        multiple
                        hidden
                        onChange={handleReelChange}
                    />
                </Box>
                <Box
                    sx={{
                        display: "grid",
                        gridTemplateColumns: "repeat(3, 1fr)",
                        gap: 1,
                    }}
                >
                    {reels.map((reel: any, i: any) => (
                        <Box
                            key={i}
                            sx={{
                                position: "relative",
                                width: "100%",
                                aspectRatio: "1 / 1",
                                borderRadius: 2,
                                overflow: "hidden",
                            }}
                        >
                            <video
                                ref={(el) => (videoRefs.current[i] = el)}
                                src={reel.public_url}
                                style={{ width: "100%", height: "100%", objectFit: "cover" }}
                                loop
                            />
                            <IconButton
                                onClick={() => handlePlayPause(i)}
                                sx={{
                                    position: "absolute",
                                    top: "50%",
                                    left: "50%",
                                    transform: "translate(-50%, -50%)",
                                    backgroundColor: "rgba(0,0,0,0.5)",
                                    "&:hover": { backgroundColor: "rgba(0,0,0,0.7)" },
                                    color: "white",
                                    width: 50,
                                    height: 50,
                                }}
                            >
                                {playingIndex === i ? (
                                    <PauseIcon fontSize="large" />
                                ) : (
                                    <PlayArrowIcon fontSize="large" />
                                )}
                            </IconButton>

                            <IconButton
                                onClick={() => {
                                    videoRefs.current.forEach((v) => v?.pause());
                                    setActiveReel(reel);
                                    setOpen(true);
                                }}
                                sx={{
                                    position: "absolute",
                                    bottom: 6,
                                    right: 6,
                                    backgroundColor: "rgba(0,0,0,0.6)",
                                    "&:hover": { backgroundColor: "rgba(0,0,0,0.8)" },
                                    color: "white",
                                    width: 32,
                                    height: 32,
                                }}
                            >
                                <OpenInFullIcon fontSize="small" />
                            </IconButton>

                            <IconButton
                                onClick={(e) => handleMenuOpen(e, reel)}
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
                </Box>

                <Menu
                    anchorEl={menuAnchor}
                    open={Boolean(menuAnchor)}
                    onClose={handleMenuClose}
                >
                    <MenuItem onClick={handleDownload}>Download</MenuItem>
                    <MenuItem onClick={handleDelete}>Delete</MenuItem>
                </Menu>

                {open && activeReel && (
                    <Box
                        sx={{
                            position: "fixed",
                            top: 0,
                            left: 0,
                            width: "100%",
                            height: "100%",
                            backgroundColor: "rgba(0,0,0,0.9)",
                            display: "flex",
                            justifyContent: "center",
                            alignItems: "center",
                            zIndex: 9999,
                        }}
                    >
                        <video
                            src={activeReel.public_url}
                            controls
                            autoPlay
                            style={{ maxWidth: "90%", maxHeight: "90%", borderRadius: 10 }}
                        />

                        <Box
                            sx={{
                                position: "absolute",
                                top: 20,
                                right: 20,
                                display: "flex",
                                gap: 1,
                                alignItems: "center",
                            }}
                        >
                            <IconButton
                                component="a"
                                href={activeReel.public_url}
                                download={handleDownload}
                                sx={{ color: "white" }}
                                title="Download"
                            >
                                <DownloadIcon />
                            </IconButton>

                            <IconButton
                                onClick={() => setOpen(false)}
                                sx={{ color: "white" }}
                                title="Close"
                            >
                                <CloseIcon />
                            </IconButton>
                        </Box>
                    </Box>
                )}
            </Card>
        </>
    )
}

export default Reels;