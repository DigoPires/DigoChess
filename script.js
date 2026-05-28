// ===== CHESS GAME - COMPLETE IMPLEMENTATION =====

// Game State
const gameState = {
    board: [],
    currentPlayer: 'white',
    selectedSquare: null,
    possibleMoves: [],
    moveHistory: [],
    capturedPieces: { white: [], black: [] },
    castlingRights: {
        white: { kingSide: true, queenSide: true },
        black: { kingSide: true, queenSide: true }
    },
    enPassantTarget: null,
    lastMove: null,
    isGameOver: false,
    isFirstMove: true,
    isFlipped: false,
    timers: { white: 600, black: 600 },
    timerInterval: null,
    moveNumber: 1
};

// Cache for board squares
let squaresCache = [];
let previousBoardState = null;

// Piece definitions (unused - removed for optimization)
// const PIECES = { ... }

// Initial board setup
const INITIAL_BOARD = [
    ['br', 'bn', 'bb', 'bq', 'bk', 'bb', 'bn', 'br'],
    ['bp', 'bp', 'bp', 'bp', 'bp', 'bp', 'bp', 'bp'],
    [null, null, null, null, null, null, null, null],
    [null, null, null, null, null, null, null, null],
    [null, null, null, null, null, null, null, null],
    [null, null, null, null, null, null, null, null],
    ['wp', 'wp', 'wp', 'wp', 'wp', 'wp', 'wp', 'wp'],
    ['wr', 'wn', 'wb', 'wq', 'wk', 'wb', 'wn', 'wr']
];

// DOM Elements (cached)
let board, turnText, turnIcon, whiteTimer, blackTimer, moveHistory;
let capturedWhiteList, capturedBlackList, promotionModal, promotionPieces;
let victoryModal, victoryTitle, victoryText, victoryIcon, stalemateModal;

// Cache DOM elements
function cacheDOMElements() {
    board = document.getElementById('board');
    turnText = document.getElementById('turnText');
    turnIcon = document.getElementById('turnIcon');
    whiteTimer = document.getElementById('whiteTimer');
    blackTimer = document.getElementById('blackTimer');
    moveHistory = document.getElementById('moveHistory');
    capturedWhiteList = document.getElementById('capturedWhiteList');
    capturedBlackList = document.getElementById('capturedBlackList');
    promotionModal = document.getElementById('promotionModal');
    promotionPieces = document.getElementById('promotionPieces');
    victoryModal = document.getElementById('victoryModal');
    victoryTitle = document.getElementById('victoryTitle');
    victoryText = document.getElementById('victoryText');
    victoryIcon = document.getElementById('victoryIcon');
    stalemateModal = document.getElementById('stalemateModal');
}

// Initialize the game
function initGame() {
    cacheDOMElements();
    loadTheme();
    resetGameState();
    createBoard();
    renderPieces();
    updateTurnIndicator();
    setupEventListeners();
}

// Reset game state
function resetGameState() {
    gameState.board = JSON.parse(JSON.stringify(INITIAL_BOARD));
    gameState.currentPlayer = 'white';
    gameState.selectedSquare = null;
    gameState.possibleMoves = [];
    gameState.moveHistory = [];
    gameState.capturedPieces = { white: [], black: [] };
    gameState.castlingRights = {
        white: { kingSide: true, queenSide: true },
        black: { kingSide: true, queenSide: true }
    };
    gameState.enPassantTarget = null;
    gameState.lastMove = null;
    gameState.isGameOver = false;
    gameState.isFirstMove = true;
    gameState.timers = { white: 600, black: 600 };
    gameState.moveNumber = 1;
    
    // Reset board state cache
    previousBoardState = null;
    
    if (gameState.timerInterval) {
        clearInterval(gameState.timerInterval);
    }
}

// Create the chess board
function createBoard() {
    board.innerHTML = '';
    squaresCache = [];
    
    for (let row = 0; row < 8; row++) {
        squaresCache[row] = [];
        for (let col = 0; col < 8; col++) {
            const square = document.createElement('div');
            const isLight = (row + col) % 2 === 0;
            square.className = `square ${isLight ? 'light' : 'dark'}`;
            square.dataset.row = row;
            square.dataset.col = col;
            
            square.addEventListener('click', () => handleSquareClick(row, col));
            
            board.appendChild(square);
            squaresCache[row][col] = square;
        }
    }
}

// Render pieces on the board (optimized - only updates changed squares)
function renderPieces() {
    // On first render, set previousBoardState to an empty board
    // so that all existing pieces are drawn (optimized diffing
    // assumes previousBoardState contains prior layout).
    const isFirstRender = !previousBoardState;
    if (isFirstRender) {
        previousBoardState = Array.from({ length: 8 }, () => Array(8).fill(null));
    }
    
    // Only update squares that have changed
    for (let row = 0; row < 8; row++) {
        for (let col = 0; col < 8; col++) {
            const currentPiece = gameState.board[row][col];
            const previousPiece = previousBoardState[row][col];
            
            // Only update if piece changed
            if (currentPiece !== previousPiece) {
                const square = squaresCache[row][col];
                
                // Remove existing piece
                const existingPiece = square.querySelector('.piece');
                if (existingPiece) {
                    existingPiece.remove();
                }
                
                // Add piece if exists
                if (currentPiece) {
                    const pieceImg = document.createElement('img');
                    pieceImg.className = 'piece';
                    pieceImg.src = `img/pieces/${currentPiece}.png`;
                    pieceImg.alt = currentPiece;
                    square.appendChild(pieceImg);
                }
            }
        }
    }
    
    // Update previous board state
    previousBoardState = JSON.parse(JSON.stringify(gameState.board));
    
    updateHighlights();
}

// Handle square click
function handleSquareClick(row, col) {
    if (gameState.isGameOver) return;
    
    const piece = gameState.board[row][col];
    const isOwnPiece = piece && getPieceColor(piece) === gameState.currentPlayer;
    
    // If clicking on own piece, select it
    if (isOwnPiece) {
        selectSquare(row, col);
        return;
    }
    
    // If a piece is selected and clicking on valid move
    if (gameState.selectedSquare) {
        const isValidMove = gameState.possibleMoves.some(
            move => move.row === row && move.col === col
        );
        
        if (isValidMove) {
            makeMove(gameState.selectedSquare.row, gameState.selectedSquare.col, row, col);
        } else {
            // Deselect if clicking on invalid square
            deselectSquare();
        }
    }
}

// Select a square
function selectSquare(row, col) {
    deselectSquare();
    gameState.selectedSquare = { row, col };
    gameState.possibleMoves = getValidMoves(row, col);
    updateHighlights();
}

// Deselect square
function deselectSquare() {
    gameState.selectedSquare = null;
    gameState.possibleMoves = [];
    updateHighlights();
}

// Get valid moves for a piece
function getValidMoves(row, col) {
    const piece = gameState.board[row][col];
    if (!piece) return [];
    
    const moves = getPossibleMoves(row, col, piece);
    
    // Filter out moves that would leave king in check
    return moves.filter(move => {
        return !wouldBeInCheck(row, col, move.row, move.col, gameState.currentPlayer);
    });
}

// Get all possible moves for a piece (without check validation)
function getPossibleMoves(row, col, piece) {
    const pieceType = piece.charAt(1);
    const color = piece.charAt(0);
    const moves = [];
    
    switch (pieceType) {
        case 'p':
            getPawnMoves(row, col, color, moves);
            break;
        case 'r':
            getRookMoves(row, col, color, moves);
            break;
        case 'n':
            getKnightMoves(row, col, color, moves);
            break;
        case 'b':
            getBishopMoves(row, col, color, moves);
            break;
        case 'q':
            getQueenMoves(row, col, color, moves);
            break;
        case 'k':
            getKingMoves(row, col, color, moves);
            break;
    }
    
    return moves;
}

// Get pawn moves
function getPawnMoves(row, col, color, moves) {
    const direction = color === 'w' ? -1 : 1;
    const startRow = color === 'w' ? 6 : 1;
    
    // Forward move
    if (isInBounds(row + direction, col) && !gameState.board[row + direction][col]) {
        moves.push({ row: row + direction, col });
        
        // Double move from starting position
        if (row === startRow && !gameState.board[row + 2 * direction][col]) {
            moves.push({ row: row + 2 * direction, col });
        }
    }
    
    // Captures
    for (const dc of [-1, 1]) {
        const newRow = row + direction;
        const newCol = col + dc;
        
        if (isInBounds(newRow, newCol)) {
            const targetPiece = gameState.board[newRow][newCol];
            // Can only capture enemy pieces (different first character)
            if (targetPiece && targetPiece.charAt(0) !== color) {
                moves.push({ row: newRow, col: newCol });
            }
            
            // En passant
            if (gameState.enPassantTarget && 
                gameState.enPassantTarget.row === newRow && 
                gameState.enPassantTarget.col === newCol) {
                moves.push({ row: newRow, col: newCol, enPassant: true });
            }
        }
    }
}

// Get rook moves
function getRookMoves(row, col, color, moves) {
    const directions = [[0, 1], [0, -1], [1, 0], [-1, 0]];
    
    for (const [dr, dc] of directions) {
        let newRow = row + dr;
        let newCol = col + dc;
        
        while (isInBounds(newRow, newCol)) {
            const targetPiece = gameState.board[newRow][newCol];
            
            if (!targetPiece) {
                moves.push({ row: newRow, col: newCol });
            } else {
                // Stop at any piece - only add move if it's an enemy piece (different first character)
                if (targetPiece.charAt(0) !== color) {
                    moves.push({ row: newRow, col: newCol });
                }
                // Stop at any piece (allied or enemy)
                break;
            }
            
            newRow += dr;
            newCol += dc;
        }
    }
}

// Get knight moves
function getKnightMoves(row, col, color, moves) {
    const offsets = [
        [-2, -1], [-2, 1], [-1, -2], [-1, 2],
        [1, -2], [1, 2], [2, -1], [2, 1]
    ];
    
    for (const [dr, dc] of offsets) {
        const newRow = row + dr;
        const newCol = col + dc;
        
        if (isInBounds(newRow, newCol)) {
            const targetPiece = gameState.board[newRow][newCol];
            // Can only move to empty squares or capture enemy pieces (different first character)
            // NEVER allied pieces
            if (!targetPiece) {
                moves.push({ row: newRow, col: newCol });
            } else if (targetPiece.charAt(0) !== color) {
                moves.push({ row: newRow, col: newCol });
            }
            // If it's an allied piece, don't add the move
        }
    }
}

// Get bishop moves
function getBishopMoves(row, col, color, moves) {
    const directions = [[1, 1], [1, -1], [-1, 1], [-1, -1]];
    
    for (const [dr, dc] of directions) {
        let newRow = row + dr;
        let newCol = col + dc;
        
        while (isInBounds(newRow, newCol)) {
            const targetPiece = gameState.board[newRow][newCol];
            
            if (!targetPiece) {
                moves.push({ row: newRow, col: newCol });
            } else {
                // Stop at any piece - only add move if it's an enemy piece (different first character)
                if (targetPiece.charAt(0) !== color) {
                    moves.push({ row: newRow, col: newCol });
                }
                // Stop at any piece (allied or enemy)
                break;
            }
            
            newRow += dr;
            newCol += dc;
        }
    }
}

// Get queen moves
function getQueenMoves(row, col, color, moves) {
    getRookMoves(row, col, color, moves);
    getBishopMoves(row, col, color, moves);
}

// Get king moves
function getKingMoves(row, col, color, moves) {
    const offsets = [
        [-1, -1], [-1, 0], [-1, 1],
        [0, -1], [0, 1],
        [1, -1], [1, 0], [1, 1]
    ];
    
    for (const [dr, dc] of offsets) {
        const newRow = row + dr;
        const newCol = col + dc;
        
        if (isInBounds(newRow, newCol)) {
            const targetPiece = gameState.board[newRow][newCol];
            // King can only move to empty squares or capture enemy pieces (different first character)
            // NEVER move to or capture allied pieces
            if (!targetPiece) {
                moves.push({ row: newRow, col: newCol });
            } else if (targetPiece.charAt(0) !== color) {
                moves.push({ row: newRow, col: newCol });
            }
            // If it's an allied piece, don't add the move
        }
    }
    
    // Castling
    if (color === 'w' && row === 7 && col === 4) {
        // King side castling
        if (gameState.castlingRights.white.kingSide &&
            !gameState.board[7][5] && !gameState.board[7][6] &&
            gameState.board[7][7] === 'wr' &&
            !isSquareAttacked(7, 4, 'black') &&
            !isSquareAttacked(7, 5, 'black') &&
            !isSquareAttacked(7, 6, 'black')) {
            moves.push({ row: 7, col: 6, castling: 'kingSide' });
        }
        
        // Queen side castling
        if (gameState.castlingRights.white.queenSide &&
            !gameState.board[7][1] && !gameState.board[7][2] && !gameState.board[7][3] &&
            gameState.board[7][0] === 'wr' &&
            !isSquareAttacked(7, 4, 'black') &&
            !isSquareAttacked(7, 3, 'black') &&
            !isSquareAttacked(7, 2, 'black')) {
            moves.push({ row: 7, col: 2, castling: 'queenSide' });
        }
    }
    
    if (color === 'b' && row === 0 && col === 4) {
        // King side castling
        if (gameState.castlingRights.black.kingSide &&
            !gameState.board[0][5] && !gameState.board[0][6] &&
            gameState.board[0][7] === 'br' &&
            !isSquareAttacked(0, 4, 'white') &&
            !isSquareAttacked(0, 5, 'white') &&
            !isSquareAttacked(0, 6, 'white')) {
            moves.push({ row: 0, col: 6, castling: 'kingSide' });
        }
        
        // Queen side castling
        if (gameState.castlingRights.black.queenSide &&
            !gameState.board[0][1] && !gameState.board[0][2] && !gameState.board[0][3] &&
            gameState.board[0][0] === 'br' &&
            !isSquareAttacked(0, 4, 'white') &&
            !isSquareAttacked(0, 3, 'white') &&
            !isSquareAttacked(0, 2, 'white')) {
            moves.push({ row: 0, col: 2, castling: 'queenSide' });
        }
    }
}

// Check if position is in bounds
function isInBounds(row, col) {
    return row >= 0 && row < 8 && col >= 0 && col < 8;
}

// Get piece color
function getPieceColor(piece) {
    return piece.charAt(0) === 'w' ? 'white' : 'black';
}

// Check if a square is attacked by a color
function isSquareAttacked(row, col, byColor) {
    const enemyColor = byColor === 'white' ? 'w' : 'b';
    
    // Check for pawn attacks
    const pawnDir = byColor === 'white' ? 1 : -1;
    for (const dc of [-1, 1]) {
        const pawnRow = row + pawnDir;
        const pawnCol = col + dc;
        if (isInBounds(pawnRow, pawnCol)) {
            const piece = gameState.board[pawnRow][pawnCol];
            if (piece === `${enemyColor}p`) return true;
        }
    }
    
    // Check for knight attacks
    const knightOffsets = [
        [-2, -1], [-2, 1], [-1, -2], [-1, 2],
        [1, -2], [1, 2], [2, -1], [2, 1]
    ];
    for (const [dr, dc] of knightOffsets) {
        const newRow = row + dr;
        const newCol = col + dc;
        if (isInBounds(newRow, newCol)) {
            const piece = gameState.board[newRow][newCol];
            if (piece && piece.charAt(0) === enemyColor && piece.charAt(1) === 'n') {
                return true;
            }
        }
    }
    
    // Check for king attacks
    const kingOffsets = [
        [-1, -1], [-1, 0], [-1, 1],
        [0, -1], [0, 1],
        [1, -1], [1, 0], [1, 1]
    ];
    for (const [dr, dc] of kingOffsets) {
        const newRow = row + dr;
        const newCol = col + dc;
        if (isInBounds(newRow, newCol)) {
            const piece = gameState.board[newRow][newCol];
            if (piece && piece.charAt(0) === enemyColor && piece.charAt(1) === 'k') {
                return true;
            }
        }
    }
    
    // Check for rook/queen attacks (straight lines)
    const straightDirections = [[0, 1], [0, -1], [1, 0], [-1, 0]];
    for (const [dr, dc] of straightDirections) {
        let newRow = row + dr;
        let newCol = col + dc;
        while (isInBounds(newRow, newCol)) {
            const piece = gameState.board[newRow][newCol];
            if (piece) {
                if (piece.charAt(0) === enemyColor && 
                    (piece.charAt(1) === 'r' || piece.charAt(1) === 'q')) {
                    return true;
                }
                break;
            }
            newRow += dr;
            newCol += dc;
        }
    }
    
    // Check for bishop/queen attacks (diagonals)
    const diagonalDirections = [[1, 1], [1, -1], [-1, 1], [-1, -1]];
    for (const [dr, dc] of diagonalDirections) {
        let newRow = row + dr;
        let newCol = col + dc;
        while (isInBounds(newRow, newCol)) {
            const piece = gameState.board[newRow][newCol];
            if (piece) {
                if (piece.charAt(0) === enemyColor && 
                    (piece.charAt(1) === 'b' || piece.charAt(1) === 'q')) {
                    return true;
                }
                break;
            }
            newRow += dr;
            newCol += dc;
        }
    }
    
    return false;
}

// Check if a move would leave the king in check
function wouldBeInCheck(fromRow, fromCol, toRow, toCol, color) {
    // Make temporary move
    const originalPiece = gameState.board[fromRow][fromCol];
    const capturedPiece = gameState.board[toRow][toCol];
    
    gameState.board[toRow][toCol] = originalPiece;
    gameState.board[fromRow][fromCol] = null;
    
    // Handle en passant capture
    let enPassantCapturedPiece = null;
    if (originalPiece.charAt(1) === 'p' && gameState.enPassantTarget &&
        toRow === gameState.enPassantTarget.row && toCol === gameState.enPassantTarget.col) {
        const captureRow = color === 'white' ? toRow + 1 : toRow - 1;
        enPassantCapturedPiece = gameState.board[captureRow][toCol];
        gameState.board[captureRow][toCol] = null;
    }
    
    // Find king position
    let kingRow, kingCol;
    for (let r = 0; r < 8; r++) {
        for (let c = 0; c < 8; c++) {
            const piece = gameState.board[r][c];
            if (piece === `${color.charAt(0)}k`) {
                kingRow = r;
                kingCol = c;
                break;
            }
        }
    }
    
    const enemyColor = color === 'white' ? 'black' : 'white';
    const inCheck = isSquareAttacked(kingRow, kingCol, enemyColor);
    
    // Restore board
    gameState.board[fromRow][fromCol] = originalPiece;
    gameState.board[toRow][toCol] = capturedPiece;
    
    if (enPassantCapturedPiece) {
        const captureRow = color === 'white' ? toRow + 1 : toRow - 1;
        gameState.board[captureRow][toCol] = enPassantCapturedPiece;
    }
    
    return inCheck;
}

function makeMove(fromRow, fromCol, toRow, toCol) {
    const piece = gameState.board[fromRow][fromCol];
    const capturedPiece = gameState.board[toRow][toCol];
    const move = gameState.possibleMoves.find(m => m.row === toRow && m.col === toCol);
    
    // Start timer on first move
    if (gameState.isFirstMove) {
        gameState.isFirstMove = false;
        startTimer();
    }
    
    // Handle special moves
    if (move.castling) {
        handleCastling(move.castling, piece.charAt(0) === 'w' ? 'white' : 'black');
    }
    
    if (move.enPassant) {
        handleEnPassant(toRow, toCol, piece.charAt(0) === 'w' ? 'white' : 'black');
    }
    
    // Update castling rights
    updateCastlingRights(piece, fromRow, fromCol);
    
    // Handle capture
    if (capturedPiece) {
        gameState.capturedPieces[gameState.currentPlayer].push(capturedPiece);
        updateCapturedPieces();
    }
    
    // Make the move
    gameState.board[toRow][toCol] = piece;
    gameState.board[fromRow][fromCol] = null;
    
    // Update en passant target
    if (piece.charAt(1) === 'p' && Math.abs(toRow - fromRow) === 2) {
        gameState.enPassantTarget = {
            row: (fromRow + toRow) / 2,
            col: fromCol
        };
    } else {
        gameState.enPassantTarget = null;
    }
    
    // Clear en-passant indicator immediately after move
    clearEnPassantIndicator();
    
    // Handle pawn promotion
    if (piece.charAt(1) === 'p' && (toRow === 0 || toRow === 7)) {
        showPromotionModal(toRow, toCol, piece.charAt(0) === 'w' ? 'white' : 'black');
        return;
    }
    
    // Record move
    recordMove(fromRow, fromCol, toRow, toCol, piece, capturedPiece);
    
    // Update last move
    gameState.lastMove = { fromRow, fromCol, toRow, toCol };
    
    // Switch player
    switchPlayer();
    
    // Render
    renderPieces();
    
    // Check for checkmate/stalemate (check opponent's position)
    checkGameEnd();
}

// Handle castling
function handleCastling(type, color) {
    if (type === 'kingSide') {
        const row = color === 'white' ? 7 : 0;
        gameState.board[row][5] = gameState.board[row][7];
        gameState.board[row][7] = null;
    } else {
        const row = color === 'white' ? 7 : 0;
        gameState.board[row][3] = gameState.board[row][0];
        gameState.board[row][0] = null;
    }
}

// Handle en passant
function handleEnPassant(toRow, toCol, color) {
    const captureRow = color === 'white' ? toRow + 1 : toRow - 1;
    const capturedPiece = gameState.board[captureRow][toCol];
    gameState.capturedPieces[color].push(capturedPiece);
    gameState.board[captureRow][toCol] = null;
    updateCapturedPieces();
}

// Update castling rights
function updateCastlingRights(piece, fromRow, fromCol) {
    const color = piece.charAt(0) === 'w' ? 'white' : 'black';
    
    if (piece.charAt(1) === 'k') {
        gameState.castlingRights[color].kingSide = false;
        gameState.castlingRights[color].queenSide = false;
    }
    
    if (piece.charAt(1) === 'r') {
        if (fromCol === 0) {
            gameState.castlingRights[color].queenSide = false;
        }
        if (fromCol === 7) {
            gameState.castlingRights[color].kingSide = false;
        }
    }
}

// Show promotion modal (optimized - reuses DOM elements)
let promotionModalInitialized = false;
let promotionModalData = { row: null, col: null, color: null };

function showPromotionModal(row, col, color) {
    promotionModalData = { row, col, color };
    
    // Initialize modal once
    if (!promotionModalInitialized) {
        initializePromotionModal();
        promotionModalInitialized = true;
    }
    
    // Update piece images based on color
    const pieces = color === 'white' ? ['wq', 'wr', 'wb', 'wn'] : ['bq', 'br', 'bb', 'bn'];
    const pieceDivs = promotionPieces.querySelectorAll('.promotion-piece');
    
    pieceDivs.forEach((div, index) => {
        const img = div.querySelector('img');
        img.src = `img/pieces/${pieces[index]}.png`;
        img.alt = pieces[index];
    });
    
    promotionModal.classList.add('active');
}

function initializePromotionModal() {
    const pieces = ['q', 'r', 'b', 'n']; // Generic piece types
    
    pieces.forEach(pieceType => {
        const pieceDiv = document.createElement('div');
        pieceDiv.className = 'promotion-piece';
        pieceDiv.dataset.pieceType = pieceType;
        
        const img = document.createElement('img');
        img.className = 'promotion-piece-img';
        pieceDiv.appendChild(img);
        
        pieceDiv.addEventListener('click', handlePromotionClick);
        promotionPieces.appendChild(pieceDiv);
    });
}

function handlePromotionClick(e) {
    const { row, col, color } = promotionModalData;
    const pieceType = e.currentTarget.dataset.pieceType;
    const piece = color.charAt(0) + pieceType;
    
    gameState.board[row][col] = piece;
    promotionModal.classList.remove('active');
    
    // Record move
    recordMove(row, col, row, col, piece, null, true);
    
    // Switch player
    switchPlayer();
    
    // Render
    renderPieces();
    
    // Check for checkmate/stalemate
    checkGameEnd();
}

// Record move
function recordMove(fromRow, fromCol, toRow, toCol, piece, captured, promotion = false) {
    const files = 'abcdefgh';
    const fromSquare = files[fromCol] + (8 - fromRow);
    const toSquare = files[toCol] + (8 - toRow);
    
    let moveNotation = '';
    
    if (promotion) {
        moveNotation = `${fromSquare}=${piece.charAt(1).toUpperCase()}`;
    } else {
        const pieceSymbol = piece.charAt(1) === 'p' ? '' : piece.charAt(1).toUpperCase();
        const captureSymbol = captured || (piece.charAt(1) === 'p' && fromCol !== toCol) ? 'x' : '';
        moveNotation = `${pieceSymbol}${fromSquare}${captureSymbol}${toSquare}`;
    }
    
    gameState.moveHistory.push({
        white: gameState.currentPlayer === 'white' ? moveNotation : null,
        black: gameState.currentPlayer === 'black' ? moveNotation : null
    });
    
    updateMoveHistory();
}

// Update move history display (optimized - incremental updates)
let moveHistoryCache = [];

function updateMoveHistory() {
    const moves = gameState.moveHistory;
    
    // Remove 'latest' class from previous latest move
    if (moveHistoryCache.length > 0) {
        const previousLatest = moveHistory.children[moveHistoryCache.length - 1];
        if (previousLatest) {
            previousLatest.classList.remove('latest');
        }
    }
    
    // Add new moves
    for (let i = moveHistoryCache.length; i < moves.length; i++) {
        const move = moves[i];
        const moveItem = document.createElement('div');
        moveItem.className = 'move-item';
        
        // Highlight the latest move
        if (i === moves.length - 1) {
            moveItem.classList.add('latest');
        }
        
        const moveNumber = document.createElement('span');
        moveNumber.className = 'move-number';
        moveNumber.textContent = `${i + 1}.`;
        
        const moveContent = document.createElement('span');
        moveContent.className = 'move-content';
        moveContent.textContent = `${move.white || ''} ${move.black || ''}`;
        
        moveItem.appendChild(moveNumber);
        moveItem.appendChild(moveContent);
        moveHistory.appendChild(moveItem);
    }
    
    moveHistoryCache = [...moves];
    moveHistory.scrollTop = moveHistory.scrollHeight;
}

// Switch player
function switchPlayer() {
    gameState.currentPlayer = gameState.currentPlayer === 'white' ? 'black' : 'white';
    
    if (gameState.currentPlayer === 'white') {
        gameState.moveNumber++;
    }
    
    deselectSquare();
    updateTurnIndicator();
}

// Update turn indicator
function updateTurnIndicator() {
    turnText.textContent = gameState.currentPlayer === 'white' ? 'Brancas' : 'Pretas';
    turnIcon.className = `turn-icon ${gameState.currentPlayer === 'black' ? 'black' : ''}`;
    
    // Update timer active state
    document.querySelectorAll('.timer').forEach(timer => {
        timer.classList.remove('active');
    });
    
    if (gameState.currentPlayer === 'white') {
        whiteTimer.parentElement.classList.add('active');
    } else {
        blackTimer.parentElement.classList.add('active');
    }
}

// Update captured pieces display (optimized - incremental updates)
let capturedPiecesCache = { white: [], black: [] };

function updateCapturedPieces() {
    // Update white captured pieces
    const whitePieces = gameState.capturedPieces.white;
    const whiteCache = capturedPiecesCache.white;
    
    // Add new pieces
    for (let i = whiteCache.length; i < whitePieces.length; i++) {
        const img = document.createElement('img');
        img.className = 'captured-piece';
        img.src = `img/pieces/${whitePieces[i]}.png`;
        img.alt = whitePieces[i];
        capturedWhiteList.appendChild(img);
    }
    capturedPiecesCache.white = [...whitePieces];
    
    // Update black captured pieces
    const blackPieces = gameState.capturedPieces.black;
    const blackCache = capturedPiecesCache.black;
    
    // Add new pieces
    for (let i = blackCache.length; i < blackPieces.length; i++) {
        const img = document.createElement('img');
        img.className = 'captured-piece';
        img.src = `img/pieces/${blackPieces[i]}.png`;
        img.alt = blackPieces[i];
        capturedBlackList.appendChild(img);
    }
    capturedPiecesCache.black = [...blackPieces];
}

// Clear en-passant indicator from all squares (optimized - uses cache)
function clearEnPassantIndicator() {
    for (let row = 0; row < 8; row++) {
        for (let col = 0; col < 8; col++) {
            squaresCache[row][col].classList.remove('en-passant');
        }
    }
}

// Update highlights (optimized - uses cached squares)
function updateHighlights() {
    // Clear all highlights first
    for (let row = 0; row < 8; row++) {
        for (let col = 0; col < 8; col++) {
            const square = squaresCache[row][col];
            square.classList.remove('selected', 'possible-move', 'possible-capture', 'in-check', 'last-move', 'en-passant');
        }
    }
    
    // Highlight selected square
    if (gameState.selectedSquare) {
        const { row, col } = gameState.selectedSquare;
        squaresCache[row][col].classList.add('selected');
    }
    
    // Highlight possible moves
    gameState.possibleMoves.forEach(move => {
        const { row, col } = move;
        const square = squaresCache[row][col];
        if (move.enPassant) {
            square.classList.add('possible-capture', 'en-passant');
        } else if (gameState.board[row][col]) {
            square.classList.add('possible-capture');
        } else {
            square.classList.add('possible-move');
        }
    });
    
    // Highlight last move
    if (gameState.lastMove) {
        squaresCache[gameState.lastMove.fromRow][gameState.lastMove.fromCol].classList.add('last-move');
        squaresCache[gameState.lastMove.toRow][gameState.lastMove.toCol].classList.add('last-move');
    }
    
    // Highlight king in check
    for (let row = 0; row < 8; row++) {
        for (let col = 0; col < 8; col++) {
            const piece = gameState.board[row][col];
            if (piece && piece.charAt(1) === 'k') {
                const color = getPieceColor(piece);
                const enemyColor = color === 'white' ? 'black' : 'white';
                if (isSquareAttacked(row, col, enemyColor)) {
                    squaresCache[row][col].classList.add('in-check');
                }
            }
        }
    }
}

// Check for checkmate or stalemate
function checkGameEnd() {
    const color = gameState.currentPlayer;
    const hasValidMoves = hasAnyValidMoves(color);
    const enemyColor = color === 'white' ? 'black' : 'white';
    const isInCheck = isKingInCheck(color);
    
    if (!hasValidMoves) {
        gameState.isGameOver = true;
        stopTimer();
        gameState.selectedSquare = null;
        gameState.possibleMoves = [];
        deselectSquare();
        updateHighlights();
        
        // Disable square interactions
        for (let row = 0; row < 8; row++) {
            for (let col = 0; col < 8; col++) {
                squaresCache[row][col].style.pointerEvents = 'none';
            }
        }
        
        if (isInCheck) {
            showVictoryModal(enemyColor, 'xeque-mate');
        } else {
            showStalemateModal();
        }
    }
}

// Check if king is in check
function isKingInCheck(color) {
    let kingRow, kingCol;
    for (let r = 0; r < 8; r++) {
        for (let c = 0; c < 8; c++) {
            const piece = gameState.board[r][c];
            if (piece === `${color.charAt(0)}k`) {
                kingRow = r;
                kingCol = c;
                break;
            }
        }
    }
    
    const enemyColor = color === 'white' ? 'black' : 'white';
    return isSquareAttacked(kingRow, kingCol, enemyColor);
}

// Check if player has any valid moves
function hasAnyValidMoves(color) {
    for (let row = 0; row < 8; row++) {
        for (let col = 0; col < 8; col++) {
            const piece = gameState.board[row][col];
            if (piece && getPieceColor(piece) === color) {
                const moves = getValidMoves(row, col);
                if (moves.length > 0) {
                    return true;
                }
            }
        }
    }
    return false;
}

// Show victory modal
function showVictoryModal(winner, reason = 'xeque-mate') {
    try {
        // Query DOM elements dynamically in case they weren't found at initialization
        const modal = victoryModal || document.getElementById('victoryModal');
        const title = victoryTitle || document.getElementById('victoryTitle');
        const text = victoryText || document.getElementById('victoryText');
        const icon = victoryIcon || document.getElementById('victoryIcon');
        
        // Defensive check - ensure modal elements exist
        if (!modal || !title || !text || !icon) {
            alert('Erro: Elementos do modal não encontrados');
            return;
        }
        
        const winnerText = winner === 'white' ? 'Brancas' : 'Pretas';
        let reasonText = '';
        
        switch (reason) {
            case 'tempo':
                reasonText = 'Tempo Acabou';
                break;
            case 'xeque-mate':
                reasonText = 'Xeque-Mate';
                break;
            case 'desistencia':
                reasonText = 'Desistência';
                break;
            default:
                reasonText = 'Xeque-Mate';
        }
        
        title.textContent = 'Vitória!';
        text.textContent = `As ${winnerText} venceram ${reasonText}!`;
        icon.textContent = '👑';
        
        // Calculate total game time
        const totalTime = calculateTotalGameTime();
        const totalMoves = gameState.moveHistory.length;
        
        // Add game stats to modal
        addGameStatsToModal(totalTime, totalMoves, winnerText, reasonText, modal);
        
        modal.classList.add('active');
        
        // Force display as fallback
        modal.style.display = 'flex';
        modal.style.zIndex = '99999';
    } catch (error) {
        alert('Erro ao mostrar modal: ' + error.message);
    }
}

// Show stalemate modal
function showStalemateModal() {
    // Query DOM element dynamically in case it wasn't found at initialization
    const modal = stalemateModal || document.getElementById('stalemateModal');
    
    // Defensive check - ensure modal element exists
    if (!modal) {
        return;
    }
    
    const totalTime = calculateTotalGameTime();
    const totalMoves = gameState.moveHistory.length;
    
    // Update stalemate modal with stats
    const stalemateTitle = modal.querySelector('.modal-title');
    const stalemateText = modal.querySelector('.modal-text');
    
    if (stalemateTitle) {
        stalemateTitle.textContent = 'Empate por Afogamento';
    }
    if (stalemateText) {
        stalemateText.textContent = 'O jogo terminou em empate por afogamento.';
    }
    
    // Add game stats to stalemate modal
    addGameStatsToModal(totalTime, totalMoves, 'Empate', 'Afogamento', modal);
    
    modal.classList.add('active');
    
    // Force display as fallback
    modal.style.display = 'flex';
}

// Calculate total game time
function calculateTotalGameTime() {
    const whiteTime = 600 - gameState.timers.white;
    const blackTime = 600 - gameState.timers.black;
    const totalSeconds = whiteTime + blackTime;
    
    const minutes = Math.floor(totalSeconds / 60);
    const seconds = totalSeconds % 60;
    
    return `${minutes}:${seconds.toString().padStart(2, '0')}`;
}

// Add game stats to modal
function addGameStatsToModal(totalTime, totalMoves, winnerText, reasonText, modalElement = victoryModal) {
    // Remove existing stats if any
    const existingStats = modalElement.querySelector('.game-stats');
    if (existingStats) {
        existingStats.remove();
    }
    
    // Create stats container
    const statsContainer = document.createElement('div');
    statsContainer.className = 'game-stats';
    
    const winnerStat = document.createElement('div');
    winnerStat.className = 'stat-item';
    winnerStat.innerHTML = `<span class="stat-label">Vencedor:</span><span class="stat-value">${winnerText}</span>`;
    
    const reasonStat = document.createElement('div');
    reasonStat.className = 'stat-item';
    reasonStat.innerHTML = `<span class="stat-label">Motivo:</span><span class="stat-value">${reasonText}</span>`;
    
    const timeStat = document.createElement('div');
    timeStat.className = 'stat-item';
    timeStat.innerHTML = `<span class="stat-label">Tempo Total:</span><span class="stat-value">${totalTime}</span>`;
    
    const movesStat = document.createElement('div');
    movesStat.className = 'stat-item';
    movesStat.innerHTML = `<span class="stat-label">Total de Jogadas:</span><span class="stat-value">${totalMoves}</span>`;
    
    statsContainer.appendChild(winnerStat);
    statsContainer.appendChild(reasonStat);
    statsContainer.appendChild(timeStat);
    statsContainer.appendChild(movesStat);
    
    // Insert before the buttons container using the button container's actual parent
    const modalContent = modalElement.querySelector('.modal-content');
    if (!modalContent) {
        console.error('Could not find .modal-content in addGameStatsToModal', modalElement);
        return;
    }
    const buttonsContainer = modalContent.querySelector('.modal-buttons');
    if (buttonsContainer && buttonsContainer.parentNode) {
        buttonsContainer.parentNode.insertBefore(statsContainer, buttonsContainer);
    } else {
        modalContent.appendChild(statsContainer);
    }
}


// Timer functions
function startTimer() {
    gameState.timerInterval = setInterval(() => {
        if (gameState.isGameOver) return;
        
        // Clamp time to minimum 0 using Math.max
        gameState.timers[gameState.currentPlayer] = Math.max(0, gameState.timers[gameState.currentPlayer] - 1);
        
        // Update display BEFORE checking for game end
        updateTimerDisplay();
        
        if (gameState.timers[gameState.currentPlayer] === 0) {
            gameState.isGameOver = true;
            stopTimer();
            gameState.selectedSquare = null;
            gameState.possibleMoves = [];
            deselectSquare();
            updateHighlights();
            
            // Disable square interactions
            const squares = document.querySelectorAll('.square');
            squares.forEach(square => {
                square.style.pointerEvents = 'none';
            });
            
            const winner = gameState.currentPlayer === 'white' ? 'black' : 'white';
            showVictoryModal(winner, 'tempo');
            return;
        }
    }, 1000);
}

function stopTimer() {
    if (gameState.timerInterval) {
        clearInterval(gameState.timerInterval);
        gameState.timerInterval = null;
    }
}

function updateTimerDisplay() {
    const whiteMinutes = Math.floor(gameState.timers.white / 60);
    const whiteSeconds = gameState.timers.white % 60;
    whiteTimer.textContent = `${whiteMinutes}:${whiteSeconds.toString().padStart(2, '0')}`;
    
    const blackMinutes = Math.floor(gameState.timers.black / 60);
    const blackSeconds = gameState.timers.black % 60;
    blackTimer.textContent = `${blackMinutes}:${blackSeconds.toString().padStart(2, '0')}`;
}

// Setup event listeners
function setupEventListeners() {
    const restartBtn = document.getElementById('restartBtn');
    const undoBtn = document.getElementById('undoBtn');
    const flipBoardBtn = document.getElementById('flipBoardBtn');
    const playAgainBtn = document.getElementById('playAgainBtn');
    const closeVictoryBtn = document.getElementById('closeVictoryBtn');
    const playAgainStalemateBtn = document.getElementById('playAgainStalemateBtn');
    const closeStalemateBtn = document.getElementById('closeStalemateBtn');
    
    if (restartBtn) restartBtn.addEventListener('click', restartGame);
    if (undoBtn) undoBtn.addEventListener('click', undoMove);
    if (flipBoardBtn) flipBoardBtn.addEventListener('click', flipBoard);
    
    if (playAgainBtn) {
        playAgainBtn.addEventListener('click', () => {
            if (victoryModal) victoryModal.classList.remove('active');
            restartGame();
        });
    }
    
    if (closeVictoryBtn) {
        closeVictoryBtn.addEventListener('click', () => {
            if (victoryModal) victoryModal.classList.remove('active');
        });
    }
    
    if (playAgainStalemateBtn) {
        playAgainStalemateBtn.addEventListener('click', () => {
            if (stalemateModal) stalemateModal.classList.remove('active');
            restartGame();
        });
    }
    
    if (closeStalemateBtn) {
        closeStalemateBtn.addEventListener('click', () => {
            if (stalemateModal) stalemateModal.classList.remove('active');
        });
    }
}


// Restart game
function restartGame() {
    stopTimer();
    resetGameState();
    // Recreate board DOM to ensure previous piece elements are removed
    createBoard();
    renderPieces();
    updateTurnIndicator();
    
    // Clear caches
    capturedPiecesCache = { white: [], black: [] };
    moveHistoryCache = [];
    capturedWhiteList.innerHTML = '';
    capturedBlackList.innerHTML = '';
    moveHistory.innerHTML = '';
    
    updateCapturedPieces();
    updateMoveHistory();
    updateTimerDisplay();
    
    // Re-enable square interactions
    for (let row = 0; row < 8; row++) {
        for (let col = 0; col < 8; col++) {
            squaresCache[row][col].style.pointerEvents = 'auto';
        }
    }
}

// Undo move (simplified version)
function undoMove() {
    if (gameState.moveHistory.length === 0 || gameState.isGameOver) return;
    
    // For a complete undo, we'd need to store full game state
    // This is a simplified version that just shows the last move
    alert('Funcionalidade de desfazer em desenvolvimento. Reinicie o jogo para começar novamente.');
}

// Flip board
function flipBoard() {
    gameState.isFlipped = !gameState.isFlipped;
    board.classList.toggle('flipped');
    
    // Also flip the coordinates
    const boardCoordinates = document.querySelector('.board-coordinates');
    if (boardCoordinates) {
        boardCoordinates.classList.toggle('flipped');
    }
}

// Theme toggle (removed - button not in HTML)
// function toggleTheme() { ... }

// Load theme from localStorage
function loadTheme() {
    const savedTheme = localStorage.getItem('digoChessTheme');
    if (savedTheme === 'light') {
        document.body.classList.add('light-mode');
    } else {
        document.body.classList.remove('light-mode');
    }
}

// Initialize game on load
document.addEventListener('DOMContentLoaded', initGame);
