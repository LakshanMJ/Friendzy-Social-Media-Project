import { Box, IconButton, Typography, TextField } from "@mui/material";
import EditIcon from "@mui/icons-material/Edit";
import CakeIcon from "@mui/icons-material/Cake";
import { LocalizationProvider } from "@mui/x-date-pickers/LocalizationProvider";
import { DatePicker } from "@mui/x-date-pickers/DatePicker";
import { AdapterDateFns } from "@mui/x-date-pickers/AdapterDateFns";
import { useState } from "react";

interface BirthdayRowProps {
  value: string;
  isEditing: boolean;
  onStartEdit: () => void;
  onClose: () => void;
  onSave: (date: string) => void;
  letEdit: any
}

const BirthdayRow = ({ value, isEditing, onStartEdit, onClose, onSave, letEdit }: BirthdayRowProps) => {

  const [date, setDate] = useState<Date | null>(value ? new Date(value) : null);

  const formatDate = (dateStr: string) => {
    if (!dateStr) return "Add your birthday";
    const d = new Date(dateStr);
    return `Born ${d.toLocaleDateString("en-US", {
      month: "long",
      day: "numeric",
      year: "numeric",
    })}`;
  };

  return (
    <LocalizationProvider dateAdapter={AdapterDateFns}>
      <Box
        sx={{
          display: "flex",
          alignItems: "center",
          gap: 1.5,
          px: 1,
          py: 0.75,
          borderRadius: 1,
          "&:hover": { backgroundColor: "#f0f2f5" },
        }}
      >
        <CakeIcon fontSize="small" sx={{ color: "#65676b" }} />

        {!isEditing ? (
          <>
            <Typography sx={{ fontSize: 14, flexGrow: 1 }}>
              {formatDate(value)}
            </Typography>
            {letEdit && (
              <IconButton size="small" onClick={onStartEdit}>
                <EditIcon sx={{ fontSize: 16 }} />
              </IconButton>
            )}
          </>
        ) : (
          <Box sx={{ flexGrow: 1 }}>
            <DatePicker
              value={date}
              onChange={(newValue) => setDate(newValue)}
              onAccept={(newValue) => {
                if (newValue) onSave(newValue.toISOString().slice(0, 10));
                onClose();
              }}
              onClose={onClose}
              slotProps={{
                textField: {
                  size: "small",
                  autoFocus: true,
                  fullWidth: true,
                  sx: {
                    "& .MuiOutlinedInput-root": {
                      height: 40,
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
                    "& .MuiOutlinedInput-input": {
                      padding: "8px 12px",
                    },
                  },
                } as any,
              }}
            />
          </Box>
        )}
      </Box>
    </LocalizationProvider>
  );
};

export default BirthdayRow;
