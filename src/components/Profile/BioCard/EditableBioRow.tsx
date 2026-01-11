import { Box, IconButton, TextField, Typography } from "@mui/material";
import EditIcon from "@mui/icons-material/Edit";
import { useState } from "react";

interface EditableRowProps {
  icon: React.ReactNode;
  value: string;
  onSave: (newValue: string) => void;
}

const EditableRow = ({ icon, value, onSave }: EditableRowProps) => {
  const [editing, setEditing] = useState(false);
  const [text, setText] = useState(value);

  const handleSave = () => {
    setEditing(false);
    if (text.trim() !== value) {
      onSave(text.trim());
    }
  };

  return (
    <Box
      sx={{
        display: "flex",
        alignItems: "center",
        gap: 1.5,
        px: 1,
        py: 0.75,
        borderRadius: 1,
        "&:hover": {
          backgroundColor: "#f0f2f5",
        },
      }}
    >
      <Box sx={{ color: "#65676b" }}>{icon}</Box>

      {!editing ? (
        <>
          <Typography sx={{ fontSize: 14, flexGrow: 1 }}>
            {value}
          </Typography>
          <IconButton size="small" onClick={() => setEditing(true)}>
            <EditIcon sx={{ fontSize: 16 }} />
          </IconButton>
        </>
      ) : (
        <TextField
          size="small"
          variant="standard"
          value={text}
          autoFocus
          fullWidth
          onChange={(e) => setText(e.target.value)}
          onBlur={handleSave}
          onKeyDown={(e) => {
            if (e.key === "Enter") handleSave();
            if (e.key === "Escape") {
              setText(value);
              setEditing(false);
            }
          }}
        />
      )}
    </Box>
  );
};

export default EditableRow;