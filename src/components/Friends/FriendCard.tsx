import { Avatar, Box, Card, Typography } from "@mui/material";

const FriendCard = ({ key, full_name, onClick }: any) => {
  return (
    <Card
      onClick={onClick}
      sx={{
        width: "100%",
        maxWidth: "100%",
        height: 150,
        borderRadius: 2,
        border: "1px solid #e0e0e0",
        display: "flex",
        flexDirection: "column",
        alignItems: "center",
        justifyContent: "center",
        cursor: "pointer",
        overflow: "hidden",
        transition: "0.2s",
        "&:hover": {
          boxShadow: 4,
          transform: "translateY(-2px)",
        },
      }}
    >
      <Avatar
        src="assets/image.png"
        sx={{ width: 72, height: 72, mb: 1 }}
      />

      <Typography
        variant="body2"
        align="center"
        noWrap
        sx={{
          maxWidth: "90%",
          overflow: "hidden",
          textOverflow: "ellipsis",
          whiteSpace: "nowrap",
        }}
      >
        {full_name}
      </Typography>
    </Card>
  );
};

export default FriendCard;
