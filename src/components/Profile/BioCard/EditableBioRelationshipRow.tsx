import {
  Box,
  IconButton,
  MenuItem,
  Select,
  Typography,
} from "@mui/material";
import EditIcon from "@mui/icons-material/Edit";

interface SelectRowProps {
  icon: React.ReactNode;
  labelPrefix?: string;
  value: string;
  options: string[];
  isEditing: boolean;
  onStartEdit: () => void;
  onClose: () => void;
  onSave: (value: string) => void;
  letEdit: any
}

const SelectRow = ({
  icon,
  labelPrefix,
  value,
  options,
  isEditing,
  onStartEdit,
  onClose,
  onSave,
  letEdit
}: SelectRowProps) => {
  return (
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
      <Box sx={{ color: "#65676b" }}>{icon}</Box>

      {!isEditing ? (
        <>
          <Typography sx={{ fontSize: 14, flexGrow: 1 }}>
            {labelPrefix}
            <b>{value}</b>
          </Typography>
          {letEdit && (
            <IconButton size="small" onClick={onStartEdit}>
              <EditIcon sx={{ fontSize: 16 }} />
            </IconButton>
          )}
        </>
      ) : (
        <Select
          size="small"
          autoFocus
          value={value}
          onChange={(e) => {
            onSave(e.target.value);
            onClose();
          }}
          onBlur={onClose}
          sx={{ flexGrow: 1, fontSize: 14 }}
        >
          {options.map((opt) => (
            <MenuItem key={opt} value={opt}>
              {opt}
            </MenuItem>
          ))}
        </Select>
      )}
    </Box>
  );
};

export default SelectRow;
