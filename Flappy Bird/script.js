const canvas = document.getElementById('gameCanvas');
const context = canvas.getContext('2d');


document.getElementById('startButton').addEventListener('click', startGame);

let gameStarted = false; 


function startGame() {
    if (!gameStarted) { 
        gameStarted = true;
        document.getElementById('welcomeMenu').style.display = 'none';
        document.getElementById('gameCanvas').style.display = 'block';
        update(); 
        playBackgroundMusic();

        
        document.getElementById('resetButton').style.display = 'block';
        document.getElementById('muteButton').style.display = 'block';
    }
}




let gameOverSound = new Audio('sunete/game_over.mp3');


let jumpSound = new Audio('sunete/jump.mp3');
let jumpSoundIsPlaying = false;


let scoreSound = new Audio('sunete/point.mp3');




const backgroundMusic = new Audio('sunete/song.mp3');


function playBackgroundMusic() {
    backgroundMusic.play();
}


function stopBackgroundMusic() {
    backgroundMusic.pause();
    backgroundMusic.currentTime = 0;
}


playBackgroundMusic();




function resetHighestScore() {
    highestScore = 0;
    localStorage.setItem('highestScore', highestScore); 
    drawHighestScore(); 
}



const muteButton = document.getElementById('muteButton');


muteButton.addEventListener('click', toggleMute);


function toggleMute() {
    if (backgroundMusic.paused) {
        
        backgroundMusic.play();
        muteButton.textContent = 'Mute/Unmute Song'; 
    } else {
        
        backgroundMusic.pause();
        muteButton.textContent = 'Mute/Unmute Song'; 
    }
}




let bird = {
    x: 50,
    y: 150,
    width: 50,
    height: 50,
    gravity: 0.05,
    lift: -2.75,
    velocity: 0
};

let pipes = [];
let frame = 0;
let score = 0;
let lastScoreUpdate = 0;
let isGameOver = false;
let pipeSpeed = 0.75;
let highestScore = localStorage.getItem('highestScore') || 0; 
highestScore = parseInt(highestScore);


document.addEventListener('keydown', () => {
    if (!isGameOver) {
        bird.velocity = bird.lift;
        
        if (!jumpSoundIsPlaying) {
            
            jumpSound.play();
            
            jumpSoundIsPlaying = true;
            
            jumpSound.addEventListener('ended', () => {
                
                jumpSoundIsPlaying = false;
            });
        } else {
            
            jumpSound.currentTime = 0;
            jumpSound.play();
        }
    } else {
        resetGame();
    }
});

document.getElementById('resetButton').addEventListener('click', resetHighestScore);


let birdImage = new Image();
birdImage.src = 'imagini/poza-pasare.png';




function drawBird() {
    context.drawImage(birdImage, bird.x, bird.y, bird.width, bird.height);
}


const pipeTopImage = new Image();
pipeTopImage.src = 'imagini/pipe_top.png';

const pipeBottomImage = new Image();
pipeBottomImage.src = 'imagini/pipe_bottom.png';


function drawPipes() {
    for (let pipe of pipes) {
        context.drawImage(pipeTopImage, pipe.x, pipe.top - pipeTopImage.height, pipe.width, pipeTopImage.height);
        context.drawImage(pipeBottomImage, pipe.x, canvas.height - pipe.bottom, pipe.width, pipeBottomImage.height);
    }
}


function updatePipes() {
    for (let pipe of pipes) {
        pipe.x -= pipeSpeed;
    }

    if (pipes.length === 0 || pipes[pipes.length - 1].x <= canvas.width - 250) {
        let gap = 170;
        let pipeHeight = Math.floor(Math.random() * (canvas.height - gap));

        if (gap < 100) {
            gap = 100;
        } else if (gap > canvas.height - 100) {
            gap = canvas.height - 100;
        }
        
        pipes.push({
            x: canvas.width,
            width: 100,
            top: pipeHeight,
            bottom: canvas.height - pipeHeight - gap
        });
    }

    pipes = pipes.filter(pipe => pipe.x + pipe.width > 0);
}


function detectCollision() {
    for (let pipe of pipes) {
        if (bird.x < pipe.x + pipe.width && bird.x + bird.width > pipe.x &&
            (bird.y < pipe.top || bird.y + bird.height > canvas.height - pipe.bottom)) {
            isGameOver = true;
        }
        if (bird.x > pipe.x + pipe.width && !pipe.passed) {
            pipe.passed = true;
            score++;
            
            scoreSound.play();
        }
    }
    if (bird.y + bird.height > canvas.height || bird.y < 0) {
        isGameOver = true;
    }

    
    if (score > highestScore) {
        highestScore = score;
        localStorage.setItem('highestScore', highestScore); 
    }
}


function updateScore() {
    const currentTime = Math.floor(frame / 60); 
    context.fillStyle = 'white';
    context.font = '30px CustomFont';
    context.fillText('Score: ' + score, 10, 30);

    
    context.strokeStyle = 'black'; 
    context.lineWidth = 1; 
    context.strokeText('Score: ' + score, 10, 30);

    
}


function drawSpeed() {
    context.fillStyle = 'white';
    context.font = '30px CustomFont';
    context.fillText('Speed: ' + pipeSpeed.toFixed(2), canvas.width - 170, 30); 

    
    context.strokeStyle = 'black'; 
    context.lineWidth = 1; 
    context.strokeText('Speed: ' + pipeSpeed.toFixed(2), canvas.width - 170, 30);
}


function resetGame() {
    bird.y = 150;
    bird.velocity = 0;
    pipes = [];
    frame = 0;
    score = 0;
    lastScoreUpdate = 0; 
    pipeSpeed = 0.75; 
    isGameOver = false;
    update();
    
    playBackgroundMusic();
}


function playGameOverSound() {
    gameOverSound.play();
}


function update() {
    context.clearRect(0, 0, canvas.width, canvas.height);

    if (!isGameOver) {
        bird.velocity += bird.gravity;
        bird.y += bird.velocity;
        drawBird();
        updatePipes();
        drawPipes();
        detectCollision();
        updateScore();
        drawSpeed();
        frame++;
        requestAnimationFrame(update);
    } else {
        
        context.drawImage(gameOverImage, canvas.width / 6.8, canvas.height / 2 - 55, 300, 80);

        
        drawHighestScore();

        
        context.fillStyle = 'white';
        context.font = '25px CustomFont';
        context.fillText('Press any key to restart', canvas.width / 10 - 5, canvas.height / 1.95 + 40);

        
        context.strokeStyle = 'black';
        context.lineWidth = 1;
        context.strokeText('Press any key to restart', canvas.width / 10 - 5, canvas.height / 1.95 + 40);

        
        playGameOverSound();

        
        stopBackgroundMusic();
    }
}


let gameOverImage = new Image();
gameOverImage.src = 'imagini/game_over.png';


function drawBackground() {
    context.drawImage(backgroundImage, 0, 0, canvas.width, canvas.height);
}


function increasePipeSpeed() {
    pipeSpeed += 0.05;
}


setInterval(increasePipeSpeed, 10000);


window.addEventListener('load', () => {
    highestScore = localStorage.getItem('highestScore') || 0;
    highestScore = parseInt(highestScore);
});


function drawHighestScore() {
    context.fillStyle = 'white';
    context.font = '30px CustomFont';
    context.fillText('Highest Score: ' + highestScore, canvas.width / 5.3, canvas.height / 1.55);

    
    context.strokeStyle = 'black';
    context.lineWidth = 1;
    context.strokeText('Highest Score: ' + highestScore, canvas.width / 5.3, canvas.height / 1.55);
}
 
