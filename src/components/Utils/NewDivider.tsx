import { Box } from "@mui/material";

const Divider = ({ onMouseDown }: { onMouseDown: (e: React.MouseEvent) => void }) => (
  <Box
    onMouseDown={onMouseDown}
    style={{
      width: 6,
      cursor: "col-resize",
      backgroundColor: "#ddd",
      userSelect: "none",
    }}
  />
);

export default Divider;
