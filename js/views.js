var app = app || {};

app.HeroView = Backbone.View.extend({
  template: _.template($('#hero-template').html()),

  events: {
    'click #next-car': 'nextCar',
    'click #prev-car': 'prevCar'
    // Buy button is now outside this view
  },

  initialize: function () {
    this.currentIndex = 0;
    this.listenTo(this.collection, 'add remove reset change', this.render);
    this.render();
  },

  getCurrentCar: function () {
    if (!this.collection.length) return null;
    if (this.currentIndex >= this.collection.length) {
      this.currentIndex = 0;
    }
    return this.collection.at(this.currentIndex);
  },

  nextCar: function () {
    if (!this.collection.length) return;
    this.currentIndex = (this.currentIndex + 1) % this.collection.length;
    this.render();
  },

  prevCar: function () {
    if (!this.collection.length) return;
    this.currentIndex =
      (this.currentIndex - 1 + this.collection.length) % this.collection.length;
    this.render();
  },

  // called when external Buy button is clicked
  buyCar: function () {
    var car = this.getCurrentCar();
    if (!car || !app.clientFormView) return;
    app.clientFormView.openForCar(car);
  },

  selectCar: function (car) {
    var index = this.collection.indexOf(car);
    if (index >= 0) {
      this.currentIndex = index;
      this.render();
    }
  },

  render: function () {
    var car = this.getCurrentCar();
    if (!car) {
      this.$el.html('<p style="color:white">No cars available.</p>');
      return this;
    }

    var html = this.template({
      index: this.currentIndex,
      total: this.collection.length,
      name: car.get('name'),
      brand: car.get('brand'),
      price: car.get('price'),
      image: car.get('image')
    });

    this.$el.html(html);
    app.selectedCar = car;
    return this;
  }
});

/* ---------- CAR ITEM VIEW ---------- */

app.CarItemView = Backbone.View.extend({
  tagName: 'div',
  className: 'car-card',
  template: _.template($('#car-item-template').html()),

  events: {
    'click .js-delete': 'deleteCar',
    'click .js-edit': 'editCar',
    'click .js-select': 'selectCar'
  },

  initialize: function (options) {
    this.formView = options.formView;
    this.heroView = options.heroView;
    this.confirmingDelete = false;
    this.confirmTimeout = null;
    this.listenTo(this.model, 'change', this.render);
  },

  deleteCar: function () {
    if (app.openDeleteModal) {
      app.openDeleteModal(this.model, this);
    }
  },


  editCar: function () {
    if (this.formView && this.formView.editCar) {
      this.formView.editCar(this.model);
    }
  },

  selectCar: function () {
    if (this.heroView && this.heroView.selectCar) {
      this.heroView.selectCar(this.model);
    }
  },

  render: function () {
    this.$el.html(this.template(this.model.toJSON()));

    this.confirmingDelete = false;
    var $btn = this.$('.js-delete');
    $btn.removeClass('confirm-delete');
    $btn.text('Delete');

    return this;
  }
});

/* ---------- CAR LIST VIEW ---------- */

app.CarListView = Backbone.View.extend({
  initialize: function (options) {
    this.formView = options.formView;
    this.heroView = options.heroView;

    this.listenTo(this.collection, 'add remove reset', this.render);
    this.render();
  },

  render: function () {
    this.$el.empty();
    if (!this.collection.length) {
      this.$el.html('<p class="small">No cars yet. Add one using the form.</p>');
      return this;
    }

    this.collection.each(
      function (car) {
        var itemView = new app.CarItemView({
          model: car,
          formView: this.formView,
          heroView: this.heroView
        });
        this.$el.append(itemView.render().el);
      },
      this
    );

    return this;
  }
});

/* ---------- CAR FORM VIEW (add / update) ---------- */

app.CarFormView = Backbone.View.extend({
  template: _.template($('#car-form-template').html()),

  events: {
    'submit #car-form': 'saveCar',
    'click #car-reset': 'resetForm'
  },

  initialize: function () {
    this.render();
  },

  render: function () {
    this.$el.html(this.template());
    return this;
  },

  editCar: function (car) {
    this.editingCar = car;
    this.$('#car-id').val(car.cid);
    this.$('#car-name').val(car.get('name'));
    this.$('#car-brand').val(car.get('brand'));
    this.$('#car-price').val(car.get('price'));
    this.$('#car-image').val(car.get('image'));
    this.$('#car-description').val(car.get('description'));
  },

  resetForm: function () {
    this.editingCar = null;
    var form = this.$('form')[0];
    if (form) form.reset();
    this.$('#car-id').val('');
  },

  saveCar: function (e) {
    e.preventDefault();

    var data = {
      name: this.$('#car-name').val(),
      brand: this.$('#car-brand').val(),
      price: parseFloat(this.$('#car-price').val() || 0),
      image: this.$('#car-image').val(),
      description: this.$('#car-description').val()
    };

    if (this.editingCar) {
      this.editingCar.set(data);
    } else {
      this.collection.add(new app.Car(data));
    }

    this.resetForm();
  }
});

/* ---------- CLIENT FORM VIEW ---------- */

app.ClientFormView = Backbone.View.extend({
  template: _.template($('#client-form-template').html()),

  events: {
    'submit #client-form': 'saveClient'
  },

  initialize: function (options) {
    this.carCollection = options.carCollection;
    this.currentCar = null;
    this.render();
  },

  render: function () {
    this.$el.html(this.template());
    this.$message = this.$('#client-message');
    return this;
  },

openForCar: function (car) {
  this.currentCar = car;
  this.$('#client-car').val(car.get('name'));

  // show the buyer modal
  $('#buyer-modal').addClass('show');

  if (this.$message && this.$message.length) {
    this.$message
      .removeClass('client-message-error client-message-success')
      .addClass('client-message-success')
      .text('You are buying: ' + car.get('name'));
  }
},



saveClient: function (e) {
  e.preventDefault();

  if (!this.$message || !this.$message.length) {
    this.$message = this.$('#client-message');
  }

  this.$message
    .removeClass('client-message-error client-message-success')
    .text('');

  if (!this.currentCar) {
    this.$message
      .addClass('client-message-error')
      .text('Please choose a car first using the "Buy this car" button.');
    return;
  }

  var name = this.$('#client-name').val();
  var card = this.$('#client-card').val();
  var address = this.$('#client-address').val();

  this.collection.add(
    new app.Client({
      name: name,
      cardNumber: card,
      address: address,
      carId: this.currentCar.cid,
      carName: this.currentCar.get('name')
    })
  );

  // Reset form
  var form = this.$('form')[0];
  if (form) form.reset();
  this.$('#client-car').val('');
  this.currentCar = null;

  // Success text ONLY (no alert)
  this.$message
    .addClass('client-message-success')
    .text('Successful purchase.');
    
  // Close modal after 1 second
  setTimeout(() => {
    $('#buyer-modal').removeClass('show');
    this.$message.text(''); // clear message when modal closes
  }, 1000);
}
});

/* ---------- CLIENT LIST VIEW ---------- */

app.ClientItemView = Backbone.View.extend({
  tagName: 'div',
  className: 'client-item',
  template: _.template($('#client-item-template').html()),

  render: function () {
    var data = this.model.toJSON();
    data.maskedCard = this.maskCard(data.cardNumber);
    this.$el.html(this.template(data));
    return this;
  },

  maskCard: function (card) {
    card = card.replace(/\s|-/g, '');
    if (card.length < 4) return '****';
    var last4 = card.slice(-4);
    return '**** **** **** ' + last4;
  }
});

app.ClientListView = Backbone.View.extend({
  initialize: function () {
    this.listenTo(this.collection, 'add remove reset', this.render);
    this.render();
  },

  render: function () {
  this.$el.empty();
  if (!this.collection.length) {
    this.$el.html('<p class="small">No recorded clients.</p>');
    return this;
  }

  this.collection.each(
    function (client) {
      var item = new app.ClientItemView({ model: client });
      this.$el.append(item.render().el);
    },
    this
  );
  return this;
}

});
