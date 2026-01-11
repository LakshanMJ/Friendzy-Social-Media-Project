import {
  Accordion,
  AccordionSummary,
  AccordionDetails,
  TextField,
  MenuItem,
  Button,
  Box,
  Typography,
} from "@mui/material";
import ExpandMoreIcon from "@mui/icons-material/ExpandMore";

const AdvancedSearchAccordion = () => {
  return (
    <Accordion
      sx={{
        mt: 2,
        borderRadius: 3,
        boxShadow: "0 6px 18px rgba(0,0,0,0.08)",
        "&:before": { display: "none" },
      }}
    >
      <AccordionSummary expandIcon={<ExpandMoreIcon />}>
        <Typography fontWeight={500}>
          Advanced Filters
        </Typography>
      </AccordionSummary>

      <AccordionDetails>
        <Box
          sx={{
            display: "flex",
            flexDirection: "column",
            gap: 2,
          }}
        >
          <TextField
            select
            label="Gender"
            size="small"
            defaultValue=""
            fullWidth
          >
            <MenuItem value="">Any</MenuItem>
            <MenuItem value="Male">Male</MenuItem>
            <MenuItem value="Female">Female</MenuItem>
          </TextField>

          <TextField
            label="Country"
            size="small"
            placeholder=""
            fullWidth
          />

          <TextField
            label="City"
            size="small"
            placeholder=""
            fullWidth
          />

          <Box sx={{ display: "flex", gap: 2 }}>
            <TextField
              label="Age from"
              type="number"
              size="small"
              fullWidth
              inputProps={{ min: 18 }}
            />
            <TextField
              label="Age to"
              type="number"
              size="small"
              fullWidth
              inputProps={{ min: 18 }}
            />
          </Box>

          <TextField
            select
            label="Relationship"
            size="small"
            defaultValue=""
            fullWidth
          >
            <MenuItem value="">Single</MenuItem>
            <MenuItem value="Male">In a relationship</MenuItem>
            <MenuItem value="Female">Married</MenuItem>
          </TextField>

          <Button
            variant="contained"
            size="small"
            sx={{ alignSelf: "flex-end" }}
          >
            Apply Filters
          </Button>
        </Box>
      </AccordionDetails>
    </Accordion>
  );
}

export default AdvancedSearchAccordion;
