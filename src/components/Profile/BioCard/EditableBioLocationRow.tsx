import { Autocomplete, Box, IconButton, TextField, Typography } from "@mui/material";
import { searchCities } from "../../../api/postsApis";
import { useEffect, useState } from "react";
import LocationOnIcon from "@mui/icons-material/LocationOn";
import EditIcon from "@mui/icons-material/Edit";

const LocationRow = ({ city, isEditing, onStartEdit, onClose, onSave, letEdit }: Props) => {

  const [input, setInput] = useState("");
  const [options, setOptions] = useState<any[]>([]);

  useEffect(() => {
    if (!isEditing) return;
    const delay = setTimeout(async () => {
      const results = await searchCities(input);
      setOptions(results);
    }, 300);

    return () => clearTimeout(delay);
  }, [input, isEditing]);

  return (
    <Box sx={{
      display: "flex", alignItems: "center", gap: 1.5, px: 1, py: 0.75,
      borderRadius: 1, "&:hover": { background: "#f0f2f5" }
    }}>

      <LocationOnIcon fontSize="small" sx={{ color: "#65676b" }} />

      {!isEditing ? (
        <>
          <Typography sx={{ fontSize: 14, flexGrow: 1 }}>
            Lives in <b>{city}</b>
          </Typography>
          {letEdit && (
            <IconButton size="small" onClick={onStartEdit}>
              <EditIcon sx={{ fontSize: 16 }} />
            </IconButton>
          )}
        </>
      ) : (
        <Autocomplete
          autoFocus
          options={options}
          getOptionLabel={(o) => o.label}
          onInputChange={(_, value) => setInput(value)}
          onChange={(_, value) => {
            if (value) onSave(value.value);
            else onClose();
          }}
          renderInput={(params) => (
            <TextField
              {...params}
              placeholder="Enter city"
              variant="outlined"
              size="small"
              onBlur={onClose}
              sx={{
                "& .MuiOutlinedInput-root": {
                  height: 35,
                  "& fieldset": {
                    borderColor: "#1976d2",
                    borderWidth: 2,
                  },
                  "&:hover fieldset": {
                    borderColor: "#1976d2",
                  },
                  "&.Mui-focused fieldset": {
                    borderColor: "#1976d2",
                    borderWidth: 2,
                  },
                },
                "& .MuiOutlinedInput-input": {
                  padding: "8px 12px",
                },
              }}
            />
          )}
          sx={{ flexGrow: 1 }}
        />
      )}
    </Box>
  );
};
export default LocationRow;