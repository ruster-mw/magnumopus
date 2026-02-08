//-------------
// other
//-------------
// const overlay = document.querySelector('.overlay');

// const portraitQuery = window.matchMedia("(orientation: portrait)");

// function updateOverlay(e) {
//   overlay.classList.toggle('overlay-hidden', !e.matches);
// }

// portraitQuery.addEventListener('change', updateOverlay);
// updateOverlay(portraitQuery);



document.getElementById('currentYear').textContent = new Date().getFullYear();

const barButtons = document.querySelectorAll('.bar-button');
const menus = document.querySelectorAll('.menu')

barButtons.forEach(button => {
    button.addEventListener('click', () => {
        menus.forEach(menu => {
            if(button.dataset.type === menu.dataset.type)
                menu.classList.add('active');
            else
                menu.classList.remove('active');
        })
    })
})  
//-------------
// settings
//-------------
const settingsList = document.querySelector('.settings-list')
const settingCategories = document.querySelectorAll('.setting-category')
const settings = document.querySelectorAll('.setting')

settingsList.addEventListener('click', (e) => {
    const item = e.target.closest('.setting-category');
    if (!item) return;
    loadSettings(item)
})
function loadSettings(newCategory){
     settingCategories.forEach(category => {
            if(category.dataset.setting === newCategory.dataset.setting)
                category.classList.add('selected-category');
            else
                category.classList.remove('selected-category');
        })
        settings.forEach(setting => {
                if(setting.dataset.setting === newCategory.dataset.setting)
                    setting.classList.add('active-setting');
                else
                    setting.classList.remove('active-setting');
        })
}
if(settingsList)
    loadSettings(document.querySelector('.setting-category[data-setting="general"]'))

//-------------
// play js
//-------------
const playAmountDiv = document.querySelector('#play-amount-config')
const playGamemodeDiv = document.querySelector('#play-gamemode-config')
const playMapDiv = document.querySelector('#play-map-config')
const startButton = document.querySelector('#start-button')
const main = document.querySelector('main')
const aside = document.querySelector('aside')
const gameSection = document.querySelector('.game-section')
const canvas = document.querySelector('#gameCanvas')
const ctx = canvas.getContext("2d");
let playerAmount = 4;
let gameMode = "classic";
let mapType = "medium";

playAmountDiv.addEventListener('click',(e) => {
    const item = e.target.closest('.play-config');
    if (!item) 
        return;
    else {
        playerAmount = parseInt(item.dataset.playeramount)
        Array.from(playAmountDiv.children).forEach(config => {
             if(config.dataset.playeramount === item.dataset.playeramount)
                config.classList.add('play-config-selected');
            else
                config.classList.remove('play-config-selected');
        })
    }
})
playGamemodeDiv.addEventListener('click',(e) => {
    const item = e.target.closest('.play-config');
    if (!item) 
        return;
    else {
        gameMode = item.dataset.gamemode
        Array.from(playGamemodeDiv.children).forEach(config => {
             if(config.dataset.gamemode === item.dataset.gamemode)
                config.classList.add('play-config-selected');
            else
                config.classList.remove('play-config-selected');
        })
    }
})
playMapDiv.addEventListener('click',(e) => {
    const item = e.target.closest('.play-config');
    if (!item) 
        return;
    else {
        mapType = item.dataset.maptype
        Array.from(playMapDiv.children).forEach(config => {
             if(config.dataset.maptype === item.dataset.maptype)
                config.classList.add('play-config-selected');
            else
                config.classList.remove('play-config-selected');
        })
    }
})



















startButton.addEventListener('click',() => {
    main.classList.toggle('hidden')
    aside.classList.toggle('hidden')
    gameSection.classList.toggle('hidden')
    gameSection.classList.toggle('active')
    canvasSize()
    startGame()
})

function startGame() {
    let game = new Game({playerAmount,gameMode,mapType,canvas})
}

// window.addEventListener('resize',canvasSize)
function canvasSize() {
    canvas.width = 900
    canvas.height = 900
}
class Game {
    constructor({playerAmount, gameMode, mapType, canvas}) {
        this.playerAmount = playerAmount;
        this.gameMode = gameMode;
        this.mapType = mapType;
        this.canvas = canvas;
        this.ctx = this.canvas.getContext('2d');
        this.secondsPassed = 0;
        this.oldTimeStamp = 0;
        this.movingSpeed = 50;
        this.width = this.canvas.width
        this.height = this.canvas.height
        this.gamesection = document.querySelector('.game-section')
        this.root =  document.querySelector(':root');
        this.color1 = getComputedStyle(this.root).getPropertyValue('--color1');
        this.color2 = getComputedStyle(this.root).getPropertyValue('--color2');
        this.color3 = getComputedStyle(this.root).getPropertyValue('--color3');
        this.color4 = getComputedStyle(this.root).getPropertyValue('--color4');
        this.color5 = getComputedStyle(this.root).getPropertyValue('--color5');
        
        this.mapSizes = new Map([
            ["small", 6],
            ["medium", 9],
            ["large", 14]
        ]);
        //hello i changed
        
        this.gameRunning = true;
        this.projectiles = [];
        this.walls = [];
        this.particles = [];



        this.mapCells = this.mapSizes.get(mapType);
        this.cells = [];
        this.cellSize = this.width / this.mapCells;
        this.current;
        this.stack = [];
        this.upgradeChance = this.mapSizes.get(mapType)

        this.players = [];


        // this.spawnPlayers();
        this.generateMaze();
        this.spawnPlayers();
        this.setupControls();
        this.gameLoop();
        this.canvas.focus();
        this.gamesection.addEventListener('click', () => this.generateMaze())
        
    }
    spawnPlayers(){
        let player = new Tank(225, 225, this.color2 , this.color3, this)
        this.players.push(player) 
    }
    setupControls(){
        window.addEventListener('keyup', (e) => {
            e.preventDefault();
                if (e.keyCode == 87 || e.keyCode == 83){
                    this.players[0].moving = 0;
                }
        })
        window.addEventListener('keydown', (e) => {
            e.preventDefault();
                switch(e.keyCode){
                    case 87: 
                        this.players[0].moving = 1
                        break;
                    case 83:
                        this.players[0].moving = -1
                        break;
                    case 65:
                        this.players[0].angle -= 1
                        break;
                    case 68:
                        this.players[0].angle += 1
                        break;
                }
        })
    }
    //TODO optimize this , too frequent division and funcion calls
    updateTanks(dt){
        this.players.forEach(player => {
            player.x += (player.v * player.moving) * Math.sin(Math.PI/180 * player.angle) 
            player.y += (player.v * player.moving) * Math.cos(Math.PI/180 * player.angle) 
        })
    }


    // i think its not needed?
    draw() {
        this.ctx.fillStyle = this.color4
        this.ctx.fillRect(0, 0, canvas.width, canvas.height)
    }

    gameLoop() {
        ctx.clearRect(0, 0, this.width, this.height)
        // this.draw();       
        this.drawMaze();
        this.updateTanks()
        this.players.forEach(player => player.drawTank())

        window.requestAnimationFrame(() => this.gameLoop());
    }

    removeWalls(current,next) {
        this.xDirection = current.i - next.i
        this.yDirection = current.j - next.j

        if(this.xDirection === 1){
            current.walls.left = false
            next.walls.right = false
        } else if (this.xDirection === -1){
            current.walls.right = false
            next.walls.left = false
        }

        if(this.yDirection === 1){
            current.walls.top = false
            next.walls.bottom = false
        } else if (this.yDirection === -1){
            current.walls.bottom = false
            next.walls.top = false
        }
    }
    upgradeMaze(){
        let cellsLength = this.cells.length
        let ind;
        for (let i = 0; i < cellsLength; i++){        
            let cell = this.cells[i]
            if (cell.i === 0 || cell.j === 0 || cell.i === this.mapCells - 1 || cell.j === this.mapCells - 1)
                continue;
            let bawazanga = Math.floor(Math.random() * (18 - this.upgradeChance))
            switch(bawazanga){
                case 0:
                    cell.walls.top = false
                    ind = this.index(cell.i, cell.j - 1)
                    this.cells[ind].walls.bottom = false
                    break;
                case 1:
                    cell.walls.right = false
                    ind = this.index(cell.i + 1, cell.j)
                    this.cells[ind].walls.left = false
                    break;
                case 2:
                    cell.walls.bottom = false
                    ind = this.index(cell.i, cell.j + 1)
                    this.cells[ind].walls.top = false
                    break;
                case 3:
                    cell.walls.left = false
                    ind = this.index(cell.i - 1, cell.j)
                    this.cells[ind].walls.right = false
                    break;
            }
        }
    }
    //generates the maze once at the start
    generateMaze(){ 
        this.cells = []

        for (let i = 0; i < this.mapCells; i++){
            for (let j = 0; j < this.mapCells; j++){
                let cell = new Cell(i, j, this.cellSize, this.color3, this)
                this.cells.push(cell)
            }
        }
        this.current = this.cells[0]
        while(true){
            this.current.visited = true
        this.next = this.current.checkNeighbors()

        if (this.next) {
            this.next.visited = true;
            this.stack.push(this.current)
            this.removeWalls(this.current,this.next)
            this.current = this.next
        } else if (this.stack.length > 0){
            this.current = this.stack.pop()
        }   else {
            break;
        }
        
        }
        this.upgradeMaze()
    }
    // not used anymore
    step() {
        this.current.visited = true
        this.next = this.current.checkNeighbors()

        if (this.next) {
            this.next.visited = true;
            this.stack.push(this.current)
            this.removeWalls(this.current,this.next)
            this.current = this.next
        } else if (this.stack.length > 0){
            this.current = this.stack.pop()
        }
        const fullyBlockedCells = this.cells.filter(cell =>
            cell.walls.top &&
            cell.walls.right &&
            cell.walls.bottom &&
            cell.walls.left
            );

    }
    //only draws the cells
    drawMaze(){
        this.cells.forEach(cell => {
            cell.drawWalls()
        });
        
    }
    index(k,l){
        if (k < 0 || l < 0 || k >= this.mapCells || l >= this.mapCells){
            return undefined
        }
        return k * this.mapCells + l
    }
}

// /0-0\---
// Tank class 
// /0-0\---

class Tank {
    constructor(x , y, tankColor, accentColor, game){    
        this.x = x;
        this.y = y;
        this.tankColor = tankColor;
        this.accentColor = accentColor;
        this.game = game;
        this.ctx = game.ctx
        this.width = 45;
        this.height = 45;
        this.lineWidth = this.width / 15;
        this.angle = 0;
        this.v = 1;
        this.moving = 0;
    }
    drawTank(){
        this.ctx.save();
        this.ctx.translate(this.x - this.width / 2  , this.y - this.height / 2)
        this.ctx.rotate(this.angle * Math.PI/180)
        console.log(this.angle)
        console.log(this.moving)
        console.log(this.v)
        //main body
        this.ctx.fillStyle = this.accentColor;
        this.ctx.fillRect(this.x + 0.2 * this.width, this.y + this.lineWidth, this.width * 0.6, this.height - this.lineWidth * 2)
        this.ctx.fillStyle = this.tankColor;
        this.ctx.fillRect(this.x + 0.2 * this.width + this.lineWidth, this.y + this.lineWidth * 2, (this.width * 0.6) - this.lineWidth * 2, (this.height) - this.lineWidth * 4)
        //tracks
        this.ctx.fillStyle = this.accentColor;
        this.ctx.fillRect(this.x , this.y + 0.15 * this.height , this.width * 0.2, this.height * 0.7)
        this.ctx.fillRect(this.x + this.width * 0.8, this.y + 0.15 * this.height , this.width * 0.2, this.height * 0.7)
        //barrel 
        this.ctx.fillStyle = this.accentColor;
        this.ctx.fillRect(this.x + 0.3 * this.width, this.y + 0.3 * this.height, this.width * 0.4, this.height * 0.4)
        this.ctx.fillRect(this.x + 0.4 * this.width , this.y - this.height * 0.2 , this.width * 0.2, this.height * 0.6)

        this.ctx.lineWidth = 1;
        this.ctx.strokeStyle = '#ffffff';
        this.ctx.strokeRect(this.x, this.y, this.width, this.height)
        
        this.ctx.restore();
    }
}










// |---------|
// Cell class 
// |---------|
class Cell {
    constructor(i,j,size,color,game){
        this.game = game;
        this.i = i;
        this.j = j;
        this.x = i * size;
        this.y = j * size;
        this.size = size;
        this.color = color;
        this.ctx = game.ctx;
        this.walls = {
            top: true,
            right: true,
            bottom: true,
            left: true
        };
        this.Thickness = 2;
        this.visited = false; 
    }

    drawWalls() { 
        this.ctx.fillStyle = this.color;
        if (this.walls.top){
            this.ctx.fillRect(this.x, this.y, this.size , this.Thickness)
        }
        if (this.walls.right){
            this.ctx.fillRect(this.x + this.size - this.Thickness, this.y, this.Thickness, this.size )
        }
        if (this.walls.bottom){
            this.ctx.fillRect(this.x, this.y + this.size - this.Thickness, this.size , this.Thickness)
        }
        if (this.walls.left){
            this.ctx.fillRect(this.x, this.y, this.Thickness, this.size )
        }
        
    }

    index(k,l){
        if (k < 0 || l < 0 || k >= this.game.mapCells || l >= this.game.mapCells){
            return undefined
        }
        return k * this.game.mapCells + l
    }

    checkNeighbors() {
        this.neighbors = [];

        this.top = this.game.cells[this.index(this.i, this.j - 1)];
        this.right = this.game.cells[this.index(this.i + 1, this.j)];
        this.bottom = this.game.cells[this.index(this.i, this.j + 1)];
        this.left = this.game.cells[this.index(this.i - 1, this.j)];

        [this.top, this.right, this.bottom, this.left].forEach(cell => {
            if (cell && !cell.visited) this.neighbors.push(cell);
        });

        if (this.neighbors.length > 0) {
            const r = Math.floor(Math.random() * this.neighbors.length);
            return this.neighbors[r];
        }
        return false
    }
    
}







class Projectile {
      
}


class Particle {
   
}

// let SelectedPlayerAmount = 1;

// playerAmountSection.addEventListener('click', (e) => {
//     if(e.target.classList.contains('play-setup-button')){
//         SelectedPlayerAmount = parseInt(e.target.dataset.amount);
//         playerAmountSection.classList.remove('play-active');
//     }
// })
