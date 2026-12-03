/**
 * Traditional 15x15 Ludo Board Coordinate System
 * 
 * Grid Coordinates:
 * - Rows: 0 (top) to 14 (bottom)
 * - Columns: 0 (left) to 14 (right)
 * 
 * Major Board Sections:
 * - Red Home:    Rows 0-5,  Cols 0-5  (Top-Left)
 * - Green Home:  Rows 0-5,  Cols 9-14 (Top-Right)
 * - Blue Home:   Rows 9-14, Cols 0-5  (Bottom-Left)
 * - Yellow Home: Rows 9-14, Cols 9-14 (Bottom-Right)
 * - Center Home: Rows 6-8,  Cols 6-8  (Goal Area with 4 colored triangles)
 */

// Shared 52-cell circular path around the board in clockwise order
// Index 0 begins at Red's starting position (row 6, col 1)
export const SHARED_PATH = [
  // Red Arm (Left arm, top row moving right)
  { row: 6, col: 1 },  // 0: Red Start
  { row: 6, col: 2 },  // 1
  { row: 6, col: 3 },  // 2
  { row: 6, col: 4 },  // 3
  { row: 6, col: 5 },  // 4
  // Top Arm (Left column moving up)
  { row: 5, col: 6 },  // 5
  { row: 4, col: 6 },  // 6
  { row: 3, col: 6 },  // 7
  { row: 2, col: 6 },  // 8: Safe Cell
  { row: 1, col: 6 },  // 9
  { row: 0, col: 6 },  // 10
  { row: 0, col: 7 },  // 11: Top edge crossover (Green entry to home lane)
  { row: 0, col: 8 },  // 12
  // Top Arm (Right column moving down)
  { row: 1, col: 8 },  // 13: Green Start
  { row: 2, col: 8 },  // 14
  { row: 3, col: 8 },  // 15
  { row: 4, col: 8 },  // 16
  { row: 5, col: 8 },  // 17
  // Right Arm (Top row moving right)
  { row: 6, col: 9 },  // 18
  { row: 6, col: 10 }, // 19
  { row: 6, col: 11 }, // 20
  { row: 6, col: 12 }, // 21: Safe Cell
  { row: 6, col: 13 }, // 22
  { row: 6, col: 14 }, // 23
  { row: 7, col: 14 }, // 24: Right edge crossover (Yellow entry to home lane)
  { row: 8, col: 14 }, // 25
  // Right Arm (Bottom row moving left)
  { row: 8, col: 13 }, // 26: Yellow Start
  { row: 8, col: 12 }, // 27
  { row: 8, col: 11 }, // 28
  { row: 8, col: 10 }, // 29
  { row: 8, col: 9 },  // 30
  // Bottom Arm (Right column moving down)
  { row: 9, col: 8 },  // 31
  { row: 10, col: 8 }, // 32
  { row: 11, col: 8 }, // 33
  { row: 12, col: 8 }, // 34: Safe Cell
  { row: 13, col: 8 }, // 35
  { row: 14, col: 8 }, // 36
  { row: 14, col: 7 }, // 37: Bottom edge crossover (Blue entry to home lane)
  { row: 14, col: 6 }, // 38
  // Bottom Arm (Left column moving up)
  { row: 13, col: 6 }, // 39: Blue Start
  { row: 12, col: 6 }, // 40
  { row: 11, col: 6 }, // 41
  { row: 10, col: 6 }, // 42
  { row: 9, col: 6 },  // 43
  // Left Arm (Bottom row moving left)
  { row: 8, col: 5 },  // 44
  { row: 8, col: 4 },  // 45
  { row: 8, col: 3 },  // 46
  { row: 8, col: 2 },  // 47: Safe Cell
  { row: 8, col: 1 },  // 48
  { row: 8, col: 0 },  // 49
  { row: 7, col: 0 },  // 50: Left edge crossover (Red entry to home lane)
  { row: 6, col: 0 }   // 51
];

// Starting position on the shared path for each color (offset by 13 cells)
export const START_POSITIONS = {
  Red:    { row: 6,  col: 1,  pathIndex: 0 },
  Green:  { row: 1,  col: 8,  pathIndex: 13 },
  Yellow: { row: 8,  col: 13, pathIndex: 26 },
  Blue:   { row: 13, col: 6,  pathIndex: 39 }
};

// 5-cell colored home lanes leading to the center triangle
export const HOME_LANES = {
  Red: [
    { row: 7, col: 1 },
    { row: 7, col: 2 },
    { row: 7, col: 3 },
    { row: 7, col: 4 },
    { row: 7, col: 5 }
  ],
  Green: [
    { row: 1, col: 7 },
    { row: 2, col: 7 },
    { row: 3, col: 7 },
    { row: 4, col: 7 },
    { row: 5, col: 7 }
  ],
  Yellow: [
    { row: 7, col: 13 },
    { row: 7, col: 12 },
    { row: 7, col: 11 },
    { row: 7, col: 10 },
    { row: 7, col: 9 }
  ],
  Blue: [
    { row: 13, col: 7 },
    { row: 12, col: 7 },
    { row: 11, col: 7 },
    { row: 10, col: 7 },
    { row: 9,  col: 7 }
  ]
};

// Safe cells marked with stars (4 starting cells + 4 star cells on paths)
export const SAFE_CELLS = [
  { row: 6,  col: 1 },  // Red start
  { row: 2,  col: 6 },  // Top-left star
  { row: 1,  col: 8 },  // Green start
  { row: 6,  col: 12 }, // Top-right star
  { row: 8,  col: 13 }, // Yellow start
  { row: 12, col: 8 }, // Bottom-right star
  { row: 13, col: 6 }, // Blue start
  { row: 8,  col: 2 }   // Bottom-left star
];

// Token starting pocket coordinates inside each 6x6 home
export const HOME_TOKEN_POSITIONS = {
  Red: [
    { row: 1, col: 1 },
    { row: 1, col: 4 },
    { row: 4, col: 1 },
    { row: 4, col: 4 }
  ],
  Green: [
    { row: 1, col: 10 },
    { row: 1, col: 13 },
    { row: 4, col: 10 },
    { row: 4, col: 13 }
  ],
  Yellow: [
    { row: 10, col: 10 },
    { row: 10, col: 13 },
    { row: 13, col: 10 },
    { row: 13, col: 13 }
  ],
  Blue: [
    { row: 10, col: 1 },
    { row: 10, col: 4 },
    { row: 13, col: 1 },
    { row: 13, col: 4 }
  ]
};

// Color hex codes matching traditional Ludo design
export const BOARD_COLORS = {
  Red: '#d32f2f',
  Green: '#388e3c',
  Yellow: '#fbc02d',
  Blue: '#1976d2'
};
