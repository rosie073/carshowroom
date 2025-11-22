var app = app || {};

// List of cars / products
app.CarList = Backbone.Collection.extend({
  model: app.Car
});

// List of clients / buyers
app.ClientList = Backbone.Collection.extend({
  model: app.Client
});
