import {
    Box,
    Button,
    IconButton,
    TextField,
    Typography,
} from "@mui/material";
import EditIcon from "@mui/icons-material/Edit";
import { useState, useEffect } from "react";

interface Props {
    labelPrefix?: string;
    value: string;
    isEditing: boolean;
    onStartEdit: () => void;
    onClose: () => void;
    onSave: (value: string) => void;
    letEdit?: any
}

const MAX_CHARS = 225;

const SelectRow = ({
    value,
    isEditing,
    onStartEdit,
    onClose,
    onSave,
    letEdit
}: Props) => {
    const [selected, setSelected] = useState<string>(value);

    useEffect(() => {
        setSelected(value);
    }, [value]);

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
                flexDirection: "column",
                gap: 1.5,
                px: 1,
                py: 0.75,
                borderRadius: 1,
                "&:hover": { backgroundColor: "#f0f2f5" },
            }}
        >
            {!isEditing ? (
                <Box
                    sx={{
                        display: "flex",
                        alignItems: "center",
                        gap: 1,
                        width: "100%",
                        maxWidth: 400,
                    }}
                >
                    <Typography
                        sx={{
                            fontSize: 14,
                            flexGrow: 1,
                            wordBreak: "break-word",
                        }}
                    >
                        <b>{value}</b>
                    </Typography>
                    {letEdit && (
                        <IconButton size="small" onClick={onStartEdit}>
                            <EditIcon sx={{ fontSize: 16 }} />
                        </IconButton>
                    )}
                </Box>
            ) : (
                <>
                    <TextField
                        size="small"
                        autoFocus
                        value={selected}
                        onChange={(e) => {
                            if (e.target.value.length <= MAX_CHARS) {
                                setSelected(e.target.value);
                            }
                        }}
                        multiline
                        minRows={1}
                        maxRows={6}
                        sx={{
                            flexGrow: 1,
                            fontSize: 14,
                            width: "100%",
                            maxWidth: 400,
                            overflow: "hidden",
                            "& .MuiInputBase-input": {
                                textAlign: "center",
                            },
                        }}
                    />

                    <Typography
                        sx={{
                            fontSize: 12,
                            color: selected.length >= MAX_CHARS ? "red" : "text.secondary",
                            textAlign: "right",
                        }}
                    >
                        {selected.length}/{MAX_CHARS}
                    </Typography>

                    <Box sx={{ display: "flex", justifyContent: "flex-end", gap: 1 }}>
                        <Button size="small" onClick={handleCancel}>
                            Cancel
                        </Button>
                        <Button size="small" variant="contained" onClick={handleSave}>
                            Save
                        </Button>
                    </Box>
                </>
            )}
        </Box>
    );
};

export default SelectRow;
