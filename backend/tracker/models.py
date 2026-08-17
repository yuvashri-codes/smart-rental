from django.db import models

class Asset(models.Model):
    equipment_id = models.CharField(max_length=100, unique=True, primary_key=True)
    equipment_name = models.CharField(max_length=255)
    type = models.CharField(max_length=100)
    site_id = models.CharField(max_length=100)
    status = models.CharField(max_length=50, default='Available') # 'Available' or 'Checked Out'

    def __str__(self):
        return f"{self.equipment_name} ({self.equipment_id})"

class Customer(models.Model):
    id = models.AutoField(primary_key=True)
    name = models.CharField(max_length=255)
    phone = models.CharField(max_length=50)
    email = models.EmailField()
    company_name = models.CharField(max_length=255)

    def __str__(self):
        return f"{self.name} ({self.company_name})"

class Rental(models.Model):
    equipment = models.ForeignKey(Asset, on_delete=models.CASCADE, related_name='rentals')
    customer = models.ForeignKey(Customer, on_delete=models.SET_NULL, null=True, blank=True, related_name='rentals')
    operator_name = models.CharField(max_length=255)
    check_in_date = models.DateField(null=True, blank=True)
    check_out_date = models.DateField() # Represents the due date/return deadline

    def __str__(self):
        return f"{self.equipment.equipment_id} - {self.operator_name}"

class UsageLog(models.Model):
    equipment = models.ForeignKey(Asset, on_delete=models.CASCADE, related_name='usage_logs')
    site_id = models.CharField(max_length=100)
    engine_hours_per_day = models.FloatField()
    idle_hours_per_day = models.FloatField()
    rental_days = models.IntegerField()
    last_operator_id = models.CharField(max_length=100, null=True, blank=True)

    def __str__(self):
        return f"Usage Log for {self.equipment.equipment_id} on Site {self.site_id}"

class Maintenance(models.Model):
    equipment = models.ForeignKey(Asset, on_delete=models.CASCADE, related_name='maintenances')
    maintenance_date = models.DateField()
    maintenance_type = models.CharField(max_length=100)
    description = models.TextField(blank=True, null=True)
    maintenance_cost = models.DecimalField(max_digits=10, decimal_places=2)
    status = models.CharField(max_length=50, default='Pending')

    def __str__(self):
        return f"Maintenance #{self.id} for {self.equipment.equipment_id} ({self.status})"
