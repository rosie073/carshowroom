var app = app || {};

// Car (product) model
app.Car = Backbone.Model.extend({
  defaults: {
    name: '',
    brand: '',
    price: 0,
    image: '',
    description: ''
  }
});

// Client model
app.Client = Backbone.Model.extend({
  defaults: {
    name: '',
    cardNumber: '',
    address: '',
    carId: null,
    carName: ''
  }
});
