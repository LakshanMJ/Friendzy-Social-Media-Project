import React, { useState } from "react";
import { Box, TextField, Avatar, Button, IconButton, Typography, Dialog, DialogContent, List, ListItem } from "@mui/material";
import PhotoIcon from "@mui/icons-material/Photo";
import CancelIcon from '@mui/icons-material/Cancel';
import LocationPinIcon from '@mui/icons-material/LocationPin';
import LocalOfferIcon from '@mui/icons-material/LocalOffer';
import MyLocationIcon from '@mui/icons-material/MyLocation';
import { useAuth } from "../../context/AuthContext";
import { LocationCard } from "./LocationCard";
import { supabase } from "../../supabase";
import FriendTagger from "./FriendTagger";

export type OSMPlace = {
  place_id: string;
  display_name: string;
  lat: string;
  lon: string;
};

const CreatePostBox = ({ loggedInUser, onPostCreated }: any) => {

  const USER_ID = loggedInUser?.id;
  const [loading, setLoading] = useState(false);
  const [text, setText] = useState("");
  const [images, setImages] = useState<File[]>([]);
  const [openLocation, setOpenLocation] = useState(false);
  const [query, setQuery] = useState("");
  const [suggestions, setSuggestions] = useState<OSMPlace[]>([]);
  const [location, setLocation] = useState<{ name: string; lat: string; lon: string } | null>(null);

  const [openTagFriends, setOpenTagFriends] = useState(false);

  const handleImageChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (!e.target.files) return;

    const selectedFiles = Array.from(e.target.files);

    setImages((prev) => {
      // limit total images to 4
      const combined = [...prev, ...selectedFiles];
      return combined.slice(0, 4);
    });
  };

  const handlePost = async () => {

    try {
      console.log("USER_ID =", loggedInUser);
      console.log("text =", text);
      console.log("images =", images);

      if (!USER_ID) {
        alert("You must be logged in to create a post.");
        return;
      }

      if (!text.trim() && images.length === 0) {
        return;
      }

      setLoading(true);

      let uploadedUrls: string[] = [];

      if (images.length > 0) {
        uploadedUrls = await Promise.all(
          images.map(async (file, index) => {
            try {
              const fileExt = file.name.split(".").pop();
              const fileName = `${Date.now()}_${index}.${fileExt}`;
              const filePath = `${USER_ID}/${fileName}`;

              const { error: uploadError } = await supabase.storage
                .from("post_content")
                .upload(filePath, file, {
                  cacheControl: "3600",
                  upsert: true,
                });

              if (uploadError) throw uploadError;

              const { data } = supabase.storage
                .from("post_content")
                .getPublicUrl(filePath);

              return data.publicUrl;
            } catch (err: any) {
              throw err;
            }
          })
        );
      } else {
      }

      const { data: newPost, error: postError } = await supabase
        .from("posts")
        .insert([
          {
            author_id: USER_ID,
            content: text || "",
            image_urls: uploadedUrls,
          },
        ])
        .select(
          `
        *,
        author:profiles(first_name, last_name, avatar)
      `
        )
        .single();

      if (postError) throw postError;

      setText("");
      setImages([]);

      if (onPostCreated) onPostCreated(newPost);

    } catch (err: any) {
      alert("Could not save post. Check console for details.");
    } finally {
      setLoading(false);
    }
  };

  const fetchOSMPlaces = async (query: string): Promise<OSMPlace[]> => {
    if (!query) return [];
    const res = await fetch(
      `https://nominatim.openstreetmap.org/search?q=${encodeURIComponent(
        query
      )}&format=json&limit=5`,
      {
        headers: {
          "User-Agent": "YourAppNameHere"
        }
      }
    );
    if (!res.ok) throw new Error("Failed to fetch places from OSM");
    const data: OSMPlace[] = await res.json();
    return data;
  };

  const handleSearchChange = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const value = e.target.value;
    setQuery(value);
    try {
      const places = await fetchOSMPlaces(value);
      setSuggestions(places);
    } catch (err) {
      console.error(err);
    }
  };

  return (
    <Box
      sx={{
        background: "#ffffffff",
        borderRadius: 3,
        p: 2,
        boxShadow: "0 2px 10px rgba(0,0,0,0.05)",
        maxWidth: 680,
      }}
    >
      <Box sx={{ display: "flex", flexDirection: "column", gap: 2, mb: 2 }}>
        <Box sx={{ display: "flex", flexDirection: "row", gap: 2 }}>
          <Avatar src={loggedInUser?.avatar} />
          <Typography sx={{ color: "black" }}>{loggedInUser?.first_name} {loggedInUser?.last_name}</Typography>
        </Box>

        <TextField
          fullWidth
          multiline
          minRows={1}
          placeholder="What’s on your mind?"
          value={text}
          onChange={(e) => setText(e.target.value)}
          variant="standard"
          InputProps={{
            disableUnderline: true,
          }}
        />

        {location && (
          <LocationCard
            location={{
              name: location.name,
              lat: location.lat,
              lon: location.lon,
              subtitle: "You and 1,228 other friends have been here"
            }}
            onRemove={() => setLocation(null)}
          />
        )}

      </Box>

      <Box
        sx={{
          width: "100%",
          height: images.length > 0 ? 300 : "0px",
          display: images.length > 0 ? "grid" : "block",
          gap: 1,
          overflowY: "auto",
          overflowX: "hidden",
          pr: 1,
          transition: "height 0.3s ease",
          gridTemplateAreas: (() => {
            switch (images.length) {
              case 1: return `'img1'`;
              case 2: return `'img1 img2'`;
              case 3: return `'img1 img2' 'img1 img3'`;
              case 4: return `'img1 img2' 'img3 img4'`;
              default: return '';
            }
          })(),
          gridTemplateColumns: (() => {
            switch (images.length) {
              case 1: return "1fr";
              case 2: return "1fr 1fr";
              case 3:
              case 4: return "1fr 1fr";
              default: return "1fr";
            }
          })(),
          gridTemplateRows: (() => {
            switch (images.length) {
              case 1: return "1fr";
              case 2: return "1fr";
              case 3:
              case 4: return "1fr 1fr";
              default: return "1fr";
            }
          })(),
        }}
      >
        {images.map((img, idx) => (
          <Box
            key={idx}
            sx={{
              position: "relative",
              width: "100%",
              height: "100%",
              gridArea: `img${idx + 1}`,
            }}
          >
            <Box
              component="img"
              src={URL.createObjectURL(img)}
              sx={{
                width: "100%",
                height: "100%",
                objectFit: "cover",
                borderRadius: 2,
              }}
            />

            <IconButton
              size="small"
              sx={{
                position: "absolute",
                top: "10%",
                left: "90%",
                transform: "translate(-50%, -50%)",
                bgcolor: "rgba(0,0,0,0.5)",
                color: "white",
                "&:hover": { bgcolor: "rgba(0,0,0,0.7)" },
              }}
              onClick={() => {
                const newImages = [...images];
                newImages.splice(idx, 1);
                setImages(newImages);
              }}
            >
              <CancelIcon />
            </IconButton>
          </Box>
        ))}
      </Box>
      <Box sx={{ display: "flex", alignItems: "center", border: "1px solid #E4E6EB", borderRadius: 2, padding: 1, mt: 1, gap: 2 }}>
        <IconButton component="label">
          <PhotoIcon />
          <input
            hidden
            type="file"
            accept="image/*"
            multiple
            onChange={handleImageChange}
          />
        </IconButton>

        <IconButton component="label" onClick={() => setOpenLocation(true)}>
          <MyLocationIcon />
        </IconButton>

        <IconButton onClick={() => setOpenTagFriends(true)}>
          <LocalOfferIcon />
        </IconButton>

        <Button
          variant="contained"
          disabled={!text && images.length === 0}
          onClick={handlePost}
          sx={{ borderRadius: 99, px: 3, ml: "auto" }}
        >
          Post
        </Button>
      </Box>

      <Dialog open={openLocation} onClose={() => setOpenLocation(false)} fullWidth>
        <DialogContent>
          <TextField
            autoFocus
            fullWidth
            placeholder="Search places"
            value={query}
            onChange={handleSearchChange}
          />

          <List>
            {suggestions.map((place) => (
              <ListItem
                button
                key={place.place_id}
                onClick={() => {
                  setLocation({ name: place.display_name, lat: place.lat, lon: place.lon });
                  setOpenLocation(false);
                  setQuery("");
                  setSuggestions([]);
                }}
              >
                <MyLocationIcon sx={{ mr: 1 }} />
                <Typography>{place.display_name}</Typography>
              </ListItem>
            ))}
          </List>
        </DialogContent>
      </Dialog>

      <FriendTagger
        open={openTagFriends}
        onClose={() => setOpenTagFriends(false)}
      />
    </Box>
  );
}

export default CreatePostBox;

