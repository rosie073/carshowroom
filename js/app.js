var app = app || {};

$(function () {
  var cars = new app.CarList([
    {
      name: 'FT-Se',
      brand: 'Car Luxe',
      price: 220000,
      image: 'img/car11.png',
      description: 'Luxury grand tourer with V12 engine.'
    },
    {
      name: ' B-Centodieci',
      brand: 'Car Luxe',
      price: 190000,
      image: 'img/car2.jpg',
      description: 'Sporty coupe for long-distance comfort.'
    },
    {
      name: 'B Continental GT',
      brand: 'Car Luxe',
      price: 160000,
      image: 'img/car33.jpg',
      description: 'Elegant four-door sedan with premium interior.'
    },
    {
      name: 'Crimson SUV',
      brand: 'Car Luxe',
      price: 175000,
      image: 'img/car44.jpg',
      description: 'Spacious SUV with off-road capability.'
    },
    {
      name: 'Ruby Roadster',
      brand: 'Car Luxe',
      price: 210000,
      image: 'img/car5.jpg',
      description: 'Two-seater convertible built for fun.'
    }
  ]);

  var clients = new app.ClientList();

  var heroView = new app.HeroView({
    el: '#hero',
    collection: cars
  });

  var carFormView = new app.CarFormView({
    el: '#car-form-container',
    collection: cars
  });

  var carListView = new app.CarListView({
    el: '#car-list',
    collection: cars,
    formView: carFormView,
    heroView: heroView
  });

  // IMPORTANT: client form is rendered in the MODAL container
  var clientFormView = new app.ClientFormView({
    el: '#client-form-container-modal',
    collection: clients,
    carCollection: cars
  });

  var clientListView = new app.ClientListView({
    el: '#client-list',
    collection: clients
  });

  app.heroView = heroView;
  app.clientFormView = clientFormView;
  app.cars = cars;
  app.clients = clients;

  // Buy button -> open buyer modal for current car
  $('#buy-button-main').on('click', function () {
    heroView.buyCar();
  });

  // Toggle clients list visibility
  $('#toggle-clients').on('click', function () {
    $('#client-list').toggleClass('hidden');
    var isHidden = $('#client-list').hasClass('hidden');
    $(this).text(isHidden ? 'Show Clients' : 'Hide Clients');
  });

  // Close buyer modal
  $('#buyer-close').on('click', function () {
    $('#buyer-modal').removeClass('show');
  });

  // ===== Delete car modal logic =====
  var pendingDelete = null;

  app.openDeleteModal = function (model, view) {
    pendingDelete = { model: model, view: view };
    $('#delete-modal').addClass('show');
  };

  function closeDeleteModal() {
    $('#delete-modal').removeClass('show');
    pendingDelete = null;
  }

  $('#delete-cancel').on('click', function () {
    closeDeleteModal();
  });

  $('#delete-confirm').on('click', function () {
    if (pendingDelete && pendingDelete.model && pendingDelete.view) {
      pendingDelete.model.collection.remove(pendingDelete.model);
      pendingDelete.view.remove();
    }
    closeDeleteModal();
  });
});
