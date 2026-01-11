import { Avatar, Box, Button, Card, Typography } from "@mui/material";

const FriendRequestCard = ({ full_name }: any) => {
    return (
        <Card
            sx={{
                width: "92%",
                mx: "auto",
                height: 190,
                borderRadius: 2,
                p: 1.5,
                display: "flex",
                flexDirection: "column",
                alignItems: "center",
                gap: 1,
                border: "1px solid rgba(0,0,0,0.08)",
                boxShadow: "0 4px 10px rgba(0,0,0,0.08)",
            }}
        >
            <Avatar
                src="assets/image.png"
                sx={{ width: 64, height: 64 }}
            />

            <Typography
                variant="body2"
                fontWeight={600}
                align="center"
                noWrap
                sx={{ maxWidth: "100%" }}
            >
                {full_name}
            </Typography>

            <Box sx={{ width: "100%", mt: "auto" }}>
                <Button
                    fullWidth
                    size="small"
                    variant="contained"
                    sx={{ mb: 0.5, textTransform: "none" }}
                >
                    Accept
                </Button>

                <Button
                    fullWidth
                    size="small"
                    variant="outlined"
                    color="error"
                    sx={{ textTransform: "none" }}
                >
                    Reject
                </Button>
            </Box>
        </Card>
    );
};

export default FriendRequestCard;
