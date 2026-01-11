import { Box, Typography, IconButton } from "@mui/material";
import CloseIcon from "@mui/icons-material/Close";

interface LocationCardProps {
    location: {
        name: string;
        lat: string;
        lon: string;
        subtitle?: string;
    };
    onRemove?: () => void;
}

const LocationCard = ({ location, onRemove }: LocationCardProps) => {
    const mapUrl = `https://maps.wikimedia.org/img/osm-intl,14,${location.lat},${location.lon},300x150.png`;

    return (
        <Box
            sx={{
                width: 300,
                borderRadius: 2,
                overflow: "hidden",
                boxShadow: "0 2px 8px rgba(0,0,0,0.15)",
                bgcolor: "#fff",
                position: "relative",
                mt: 2,
            }}
        >
            <Box component="img" src={mapUrl} alt={location.name} sx={{ width: "100%", height: 150, objectFit: "cover" }} />

            <Box sx={{ p: 1.5 }}>
                <Typography sx={{ fontSize: 12, color: "gray", textTransform: "uppercase" }}>
                    City
                </Typography>
                <Typography sx={{ fontSize: 16, fontWeight: 600 }}>
                    {location.name}
                </Typography>
                {location.subtitle && (
                    <Typography sx={{ fontSize: 12, color: "gray", mt: 0.5 }}>
                        {location.subtitle}
                    </Typography>
                )}
            </Box>

            {onRemove && (
                <IconButton
                    onClick={onRemove}
                    sx={{ position: "absolute", top: 4, right: 4, bgcolor: "rgba(255,255,255,0.7)", "&:hover": { bgcolor: "white" } }}
                    size="small"
                >
                    <CloseIcon fontSize="small" />
                </IconButton>
            )}
        </Box>
    );
};

export default LocationCard;
