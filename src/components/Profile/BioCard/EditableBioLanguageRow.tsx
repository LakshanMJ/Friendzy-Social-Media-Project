import {
  Autocomplete,
  Box,
  Button,
  IconButton,
  TextField,
  Typography,
} from "@mui/material";
import EditIcon from "@mui/icons-material/Edit";
import LanguageIcon from "@mui/icons-material/Language";
import { useEffect, useState } from "react";

const LANGUAGE_OPTIONS = [
  "English",
  "Spanish",
  "French",
  "German",
  "Hindi",
  "Tamil",
  "Sinhala",
  "Japanese",
  "Korean",
];

interface Props {
  value: string[];
  isEditing: boolean;
  onStartEdit: () => void;
  onClose: () => void;
  onSave: (langs: string[]) => void;
  letEdit: any;
}

const LanguagesRow = ({ value, isEditing, onStartEdit, onClose, onSave, letEdit }: Props) => {

  const [selected, setSelected] = useState<string[]>(value);

  useEffect(() => {
    if (!isEditing) setSelected(value);
  }, [isEditing, value]);

  const handleCancel = () => {
    setSelected(value);
    onClose();
  };

  const handleSave = () => {
    onSave(selected);
    onClose();
  };

  return (
    <Box
      sx={{
        display: "flex",
        gap: 1.5,
        px: 1,
        py: 0.75,
        borderRadius: 1,
        "&:hover": !isEditing ? { backgroundColor: "#f0f2f5" } : undefined,
      }}
    >
      <LanguageIcon fontSize="small" sx={{ color: "#65676b", mt: 0.5 }} />

      {!isEditing ? (
        <>
          <Typography sx={{ fontSize: 14, flexGrow: 1 }}>
            Speaks <b>{value.join(", ") || "—"}</b>
          </Typography>

          {letEdit && (
            <IconButton size="small" onClick={onStartEdit}>
              <EditIcon sx={{ fontSize: 16 }} />
            </IconButton>
          )}

        </>
      ) : (
        <Box sx={{ flexGrow: 1 }}>
          <Autocomplete
            multiple
            options={LANGUAGE_OPTIONS}
            value={selected}
            onChange={(_, newValue) => setSelected(newValue)}
            renderInput={(params) => (
              <TextField
                {...params}
                autoFocus
                placeholder="Search languages"
                variant="outlined"
                size="small"
                fullWidth
                sx={{
                  "& .MuiOutlinedInput-root": {
                    minHeight: 40,
                    padding: "2px 8px",
                    flexWrap: "wrap",
                    "& fieldset": {
                      borderColor: "#c4c4c4",
                      borderWidth: 1,
                    },
                    "&:hover fieldset": {
                      borderColor: "#1976d2",
                    },
                    "&.Mui-focused fieldset": {
                      borderColor: "#1976d2",
                      borderWidth: 2,
                    },
                  },
                  "& .MuiAutocomplete-input": {
                    padding: 0,
                    margin: 0,
                  },
                  "& .MuiAutocomplete-tag": {
                    margin: "2px 2px 2px 0",
                  },
                  "& .MuiAutocomplete-endAdornment": {
                    top: "50%",
                    transform: "translateY(-50%)",
                  },
                }}
              />
            )}
            sx={{ flexGrow: 1 }}
          />

          <Box sx={{ display: "flex", justifyContent: "flex-end", gap: 1, mt: 1 }}>
            <Button size="small" onClick={handleCancel}>
              Cancel
            </Button>

            <Button size="small" variant="contained" onClick={handleSave}>
              Save
            </Button>
          </Box>
        </Box>
      )}
    </Box>
  );
};

export default LanguagesRow;
