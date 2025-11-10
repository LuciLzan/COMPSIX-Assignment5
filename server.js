/**
 * DOCUMENTATION: https://documenter.getpostman.com/view/49927572/2sB3Wtqy9u
 */

// Import packages, initialize an express app, and define the port you will use

//Via https://app.rize.education/courses/4751/resource/b093c68c-a3fe-48f8-81f4-d1a710458eb0?weekId=10837
const express = require('express');
const { body, validationResult } = require('express-validator');
const app = express();
const port = 3000;

// Middleware to parse JSON requests
app.use(express.json());


//Via https://app.rize.education/courses/4751/resource/605a2d59-1067-4f32-b2a6-abb15325a7f4?weekId=10837
const requestLogger = (req, res, next) => {
  const timestamp = new Date().toISOString();
  console.log(`[${timestamp}] ${req.method} ${req.originalUrl}`);

  // Log request body for POST and PUT requests
  if (req.method === 'POST' || req.method === 'PUT') {
    console.log('Request Body:',
        JSON.stringify(req.body, null, 2));
  }

  next(); // Pass control to next middleware
};

/*
Implement Input Validation Middleware: Create validation middleware for your POST and PUT endpoints using express-validator that ensures:

Name: Required string, minimum 3 characters
Description: Required string, minimum 10 characters
Price: Required number, greater than 0
Category: Required string, must be one of: "appetizer", "entree", "dessert", "beverage"
Ingredients: Required array with at least 1 ingredient
Available: Boolean (defaults to true)
 */
const requestValidator = (req,res,next) => {
  // Log request body for POST and PUT requests
  let errors = validationResult(req)
  let errorString = []
  if(!errors.isEmpty()) {
    errors.array().map(error => {
      errorString.push(error.msg)
    })
    return res.status(400).json({
      error: 'Validation failed',
      messages: errorString
    });
  }
  next()
}
app.use(requestValidator)
// Custom logging middleware
app.use(requestLogger);

//Via https://app.rize.education/courses/4751/resource/21972863-1abd-4c52-9b0a-a3d2ba25aac0?weekId=10837
// Only start server when running directly, not when testing
if (require.main === module) {
  app.listen(port, () => {
    console.log(`API server running at
    http://localhost:${port}`);
  });
}

// Data for the server
const menuItems = [
  {
    id: 1,
    name: "Classic Burger",
    description: "Beef patty with lettuce, tomato, and cheese on a sesame seed bun",
    price: 12.99,
    category: "entree",
    ingredients: ["beef", "lettuce", "tomato", "cheese", "bun"],
    available: true
  },
  {
    id: 2,
    name: "Chicken Caesar Salad",
    description: "Grilled chicken breast over romaine lettuce with parmesan and croutons",
    price: 11.50,
    category: "entree",
    ingredients: ["chicken", "romaine lettuce", "parmesan cheese", "croutons", "caesar dressing"],
    available: true
  },
  {
    id: 3,
    name: "Mozzarella Sticks",
    description: "Crispy breaded mozzarella served with marinara sauce",
    price: 8.99,
    category: "appetizer",
    ingredients: ["mozzarella cheese", "breadcrumbs", "marinara sauce"],
    available: true
  },
  {
    id: 4,
    name: "Chocolate Lava Cake",
    description: "Warm chocolate cake with molten center, served with vanilla ice cream",
    price: 7.99,
    category: "dessert",
    ingredients: ["chocolate", "flour", "eggs", "butter", "vanilla ice cream"],
    available: true
  },
  {
    id: 5,
    name: "Fresh Lemonade",
    description: "House-made lemonade with fresh lemons and mint",
    price: 3.99,
    category: "beverage",
    ingredients: ["lemons", "sugar", "water", "mint"],
    available: true
  },
  {
    id: 6,
    name: "Fish and Chips",
    description: "Beer-battered cod with seasoned fries and coleslaw",
    price: 14.99,
    category: "entree",
    ingredients: ["cod", "beer batter", "potatoes", "coleslaw", "tartar sauce"],
    available: false
  }
];

const exists = [
  body("name")        .exists().withMessage("Name is required"),
  body("description") .exists().withMessage("Description is required"),
  body("price")       .exists().withMessage("Price is required"),
  body("category")    .exists().withMessage("Category is required"),
  body("ingredients") .exists().withMessage("Ingredients is required"),
  body("available")   .default(true)
]
const fieldValidation = [
  body("name")        .optional().isString().isLength({min:3}).withMessage("Name must be longer than 3 character"),
  body("description") .optional().isString().isLength({min:10}).withMessage("Name must be longer than 10 character"),
  body("price")       .optional().isFloat({gt:0}).withMessage("Price must be greater than 0"),
  body("category")    .optional().isIn(["appetizer", "entree", "dessert", "beverage"]).withMessage("Category must match [\"appetizer\", \"entree\", \"dessert\", \"beverage\"]"),
  body("ingredients") .optional().isArray({min:1}).withMessage("There must be at least one ingredient"),
  body("available")   .optional().default(true).isBoolean().withMessage("Availability must be a boolean"),
]

// Define routes and implement middleware here
//GET /api/menu - Retrieve all menu items
app.get('/api/menu', (req, res) => {
  res.status(200).json(menuItems);
})
//GET /api/menu/:id - Retrieve a specific menu item
app.get('/api/menu/:id', (req, res) => {
  let item = menuItems.find(item => item.id === parseInt(req.params.id));
  item? res.status(200).json(item) : res.status(404).json({message:`Unknown Menu Item ID: ${req.params.id}`})
})
//POST /api/menu - Add a new menu item
app.post('/api/menu',[...exists,...fieldValidation],requestValidator, (req, res) => {
  let item = req.body;
  item.id = menuItems.length+1
  menuItems.push(item);
  res.status(201).json(item);
})
//PUT /api/menu/:id - Update an existing menu item
app.put('/api/menu/:id',fieldValidation,requestValidator, (req, res) => {
  let item = menuItems.find(item => item.id === parseInt(req.params.id));
  if (!item) return res.status(404).json({message:`Unknown Menu Item ID: ${req.params.id}`})
  let newProps = req.body;
  for(let prop in newProps) {
    item[prop] = newProps[prop];
  }
  res.status(200).json(item);
})
//DELETE /api/menu/:id - Remove a menu item
app.delete('/api/menu/:id', (req, res) => {
  let item = menuItems.find(item => item.id === parseInt(req.params.id));
  if (!item) return res.status(404).json({message:`Unknown Menu Item ID: ${req.params.id}`})
  menuItems.splice(menuItems.indexOf(item), 1)
  res.status(200).json(item);
})

