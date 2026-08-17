import json
import datetime
from django.http import JsonResponse
from django.views.decorators.csrf import csrf_exempt
from django.contrib.auth import authenticate, login
from .models import Asset, Rental, UsageLog, Customer, Maintenance

def check_admin_role(request):
    return request.user.is_authenticated and request.user.is_superuser

def check_authenticated(request):
    return request.user.is_authenticated

@csrf_exempt
def api_login(request):
    if request.method == 'POST':
        try:
            data = json.loads(request.body)
            username = data.get('username')
            password = data.get('password')
            
            user = authenticate(username=username, password=password)
            if user is not None:
                login(request, user)
                role = 'admin' if user.is_superuser else 'user'
                return JsonResponse({
                    'status': 'success', 
                    'role': role,
                    'username': user.username
                })
            return JsonResponse({'status': 'error', 'message': 'Invalid credentials'}, status=400)
        except Exception as e:
            return JsonResponse({'status': 'error', 'message': str(e)}, status=400)
    return JsonResponse({'status': 'error', 'message': 'Method not allowed'}, status=405)

@csrf_exempt
def api_dashboard(request):
    if not check_authenticated(request):
        return JsonResponse({'status': 'error', 'message': 'Unauthorized'}, status=401)
    if request.method == 'GET':
        total = Asset.objects.count()
        available = Asset.objects.filter(status='Available').count()
        checked_out = Asset.objects.filter(status='Checked Out').count()
        
        # Overdue alerts: Check-Out Date (due date) is in the past, and check_in_date is null
        today = datetime.date.today()
        overdue = Rental.objects.filter(check_in_date__isnull=True, check_out_date__lt=today).count()
        
        # Get list of overdue rentals
        overdue_rentals = []
        for r in Rental.objects.filter(check_in_date__isnull=True, check_out_date__lt=today):
            overdue_rentals.append({
                'id': r.id,
                'equipment_id': r.equipment.equipment_id,
                'equipment_name': r.equipment.equipment_name,
                'operator_name': r.operator_name,
                'check_out_date': r.check_out_date.strftime('%Y-%m-%d'),
            })
            
        return JsonResponse({
            'total_assets': total,
            'available_assets': available,
            'checked_out_assets': checked_out,
            'overdue_assets': overdue,
            'overdue_rentals': overdue_rentals
        })
    return JsonResponse({'status': 'error', 'message': 'Method not allowed'}, status=405)

@csrf_exempt
def api_assets(request, equipment_id=None):
    if not check_authenticated(request):
        return JsonResponse({'status': 'error', 'message': 'Unauthorized'}, status=401)
    if request.method == 'GET':
        if equipment_id:
            try:
                asset = Asset.objects.get(equipment_id=equipment_id)
                return JsonResponse({
                    'equipment_id': asset.equipment_id,
                    'equipment_name': asset.equipment_name,
                    'type': asset.type,
                    'site_id': asset.site_id,
                    'status': asset.status
                })
            except Asset.DoesNotExist:
                return JsonResponse({'status': 'error', 'message': 'Asset not found'}, status=404)
        
        assets = list(Asset.objects.all().values())
        return JsonResponse(assets, safe=False)
        
    elif request.method == 'POST':
        if not check_admin_role(request):
            return JsonResponse({'status': 'error', 'message': 'Admin privilege required'}, status=403)
        try:
            data = json.loads(request.body)
            # check if asset with same equipment_id exists
            eq_id = data.get('equipment_id')
            if Asset.objects.filter(equipment_id=eq_id).exists():
                return JsonResponse({'status': 'error', 'message': 'Equipment ID already exists'}, status=400)
                
            asset = Asset.objects.create(
                equipment_id=eq_id,
                equipment_name=data.get('equipment_name'),
                type=data.get('type'),
                site_id=data.get('site_id'),
                status=data.get('status', 'Available')
            )
            return JsonResponse({'status': 'success', 'message': 'Asset created'})
        except Exception as e:
            return JsonResponse({'status': 'error', 'message': str(e)}, status=400)
            
    elif request.method == 'PUT':
        if not check_admin_role(request):
            return JsonResponse({'status': 'error', 'message': 'Admin privilege required'}, status=403)
        try:
            data = json.loads(request.body)
            asset = Asset.objects.get(equipment_id=equipment_id)
            asset.equipment_name = data.get('equipment_name', asset.equipment_name)
            asset.type = data.get('type', asset.type)
            asset.site_id = data.get('site_id', asset.site_id)
            asset.status = data.get('status', asset.status)
            asset.save()
            return JsonResponse({'status': 'success', 'message': 'Asset updated'})
        except Asset.DoesNotExist:
            return JsonResponse({'status': 'error', 'message': 'Asset not found'}, status=404)
        except Exception as e:
            return JsonResponse({'status': 'error', 'message': str(e)}, status=400)
            
    elif request.method == 'DELETE':
        if not check_admin_role(request):
            return JsonResponse({'status': 'error', 'message': 'Admin privilege required'}, status=403)
        try:
            asset = Asset.objects.get(equipment_id=equipment_id)
            asset.delete()
            return JsonResponse({'status': 'success', 'message': 'Asset deleted'})
        except Asset.DoesNotExist:
            return JsonResponse({'status': 'error', 'message': 'Asset not found'}, status=404)
        except Exception as e:
            return JsonResponse({'status': 'error', 'message': str(e)}, status=400)

@csrf_exempt
def api_rentals(request):
    if not check_authenticated(request):
        return JsonResponse({'status': 'error', 'message': 'Unauthorized'}, status=401)
    if request.method == 'GET':
        rentals = []
        for r in Rental.objects.all().order_by('-id'):
            # Check if overdue
            is_overdue = False
            if r.check_in_date is None and r.check_out_date < datetime.date.today():
                is_overdue = True
            rentals.append({
                'id': r.id,
                'equipment_id': r.equipment.equipment_id,
                'equipment_name': r.equipment.equipment_name,
                'customer_name': r.customer.name if r.customer else "Walk-in Operator",
                'operator_name': r.operator_name,
                'check_in_date': r.check_in_date.strftime('%Y-%m-%d') if r.check_in_date else None,
                'check_out_date': r.check_out_date.strftime('%Y-%m-%d'),
                'is_overdue': is_overdue
            })
        return JsonResponse(rentals, safe=False)
        
    elif request.method == 'POST':
        if not check_admin_role(request):
            return JsonResponse({'status': 'error', 'message': 'Admin privilege required'}, status=403)
        try:
            data = json.loads(request.body)
            equipment_id = data.get('equipment_id')
            operator_name = data.get('operator_name')
            customer_id = data.get('customer_id')
            # check_out_date is string representing date
            check_out_date = datetime.datetime.strptime(data.get('check_out_date'), '%Y-%m-%d').date()
            
            asset = Asset.objects.get(equipment_id=equipment_id)
            if asset.status == 'Checked Out':
                return JsonResponse({'status': 'error', 'message': 'Asset is already checked out'}, status=400)
                
            customer = None
            if customer_id:
                try:
                    customer = Customer.objects.get(id=customer_id)
                except Customer.DoesNotExist:
                    pass
                    
            rental = Rental.objects.create(
                equipment=asset,
                customer=customer,
                operator_name=operator_name,
                check_out_date=check_out_date
            )
            
            # Update asset status
            asset.status = 'Checked Out'
            asset.save()
            
            return JsonResponse({'status': 'success', 'message': 'Asset checked out successfully'})
        except Asset.DoesNotExist:
            return JsonResponse({'status': 'error', 'message': 'Asset not found'}, status=404)
        except Exception as e:
            return JsonResponse({'status': 'error', 'message': str(e)}, status=400)
            
    elif request.method == 'PUT': # Check-In
        if not check_admin_role(request):
            return JsonResponse({'status': 'error', 'message': 'Admin privilege required'}, status=403)
        try:
            data = json.loads(request.body)
            rental_id = data.get('rental_id')
            rental = Rental.objects.get(id=rental_id)
            
            if rental.check_in_date is not None:
                return JsonResponse({'status': 'error', 'message': 'Asset already checked in'}, status=400)
                
            rental.check_in_date = datetime.date.today()
            rental.save()
            
            # Update asset status
            asset = rental.equipment
            asset.status = 'Available'
            asset.save()
            
            return JsonResponse({'status': 'success', 'message': 'Asset checked in successfully'})
        except Rental.DoesNotExist:
            return JsonResponse({'status': 'error', 'message': 'Rental record not found'}, status=404)
        except Exception as e:
            return JsonResponse({'status': 'error', 'message': str(e)}, status=400)

@csrf_exempt
def api_usage(request):
    if not check_admin_role(request):
        return JsonResponse({'status': 'error', 'message': 'Admin privilege required'}, status=403)
    if request.method == 'GET':
        logs = []
        for log in UsageLog.objects.all().order_by('-id'):
            is_anomaly = False
            reasons = []
            if log.idle_hours_per_day > 8:
                is_anomaly = True
                reasons.append("Idle Hours > 8")
            if log.rental_days > 20:
                is_anomaly = True
                reasons.append("Rental Days > 20")
            if log.equipment.status == 'Damaged':
                is_anomaly = True
                reasons.append("Damaged Asset")
                
            logs.append({
                'id': log.id,
                'equipment_id': log.equipment.equipment_id,
                'equipment_name': log.equipment.equipment_name,
                'site_id': log.site_id,
                'engine_hours_per_day': log.engine_hours_per_day,
                'idle_hours_per_day': log.idle_hours_per_day,
                'rental_days': log.rental_days,
                'last_operator_id': log.last_operator_id,
                'is_anomaly': is_anomaly,
                'anomaly_reasons': ", ".join(reasons) if is_anomaly else ""
            })
        return JsonResponse(logs, safe=False)
        
    elif request.method == 'POST':
        try:
            data = json.loads(request.body)
            equipment_id = data.get('equipment_id')
            asset = Asset.objects.get(equipment_id=equipment_id)
            
            # optional last_operator_id can be empty or null
            last_op = data.get('last_operator_id')
            if last_op is not None:
                last_op = last_op.strip()
                if last_op == "":
                    last_op = None
            
            log = UsageLog.objects.create(
                equipment=asset,
                site_id=data.get('site_id'),
                engine_hours_per_day=float(data.get('engine_hours_per_day', 0)),
                idle_hours_per_day=float(data.get('idle_hours_per_day', 0)),
                rental_days=int(data.get('rental_days', 0)),
                last_operator_id=last_op
            )
            return JsonResponse({'status': 'success', 'message': 'Usage logged successfully'})
        except Asset.DoesNotExist:
            return JsonResponse({'status': 'error', 'message': 'Asset not found'}, status=404)
        except Exception as e:
            return JsonResponse({'status': 'error', 'message': str(e)}, status=400)

@csrf_exempt
def api_forecast(request):
    if not check_admin_role(request):
        return JsonResponse({'status': 'error', 'message': 'Admin privilege required'}, status=403)
    if request.method == 'GET':
        types = Asset.objects.values_list('type', flat=True).distinct()
        forecasts = []
        for t in types:
            count = Rental.objects.filter(equipment__type=t).count()
            if count > 5:
                demand = "High Demand"
            elif count >= 2:
                demand = "Medium Demand"
            else:
                demand = "Low Demand"
            forecasts.append({
                'type': t,
                'rental_count': count,
                'demand': demand
            })
        return JsonResponse(forecasts, safe=False)
    return JsonResponse({'status': 'error', 'message': 'Method not allowed'}, status=405)

@csrf_exempt
def api_anomalies(request):
    if not check_admin_role(request):
        return JsonResponse({'status': 'error', 'message': 'Admin privilege required'}, status=403)
    if request.method == 'GET':
        anomalies = []
        for log in UsageLog.objects.all().order_by('-id'):
            is_anomaly = False
            reasons = []
            if log.idle_hours_per_day > 8:
                is_anomaly = True
                reasons.append("Idle Hours > 8")
            if log.rental_days > 20:
                is_anomaly = True
                reasons.append("Rental Days > 20")
            if log.equipment.status == 'Damaged':
                is_anomaly = True
                reasons.append("Damaged Asset")
                
            if is_anomaly:
                anomalies.append({
                    'id': log.id,
                    'equipment_id': log.equipment.equipment_id,
                    'equipment_name': log.equipment.equipment_name,
                    'site_id': log.site_id,
                    'engine_hours_per_day': log.engine_hours_per_day,
                    'idle_hours_per_day': log.idle_hours_per_day,
                    'rental_days': log.rental_days,
                    'last_operator_id': log.last_operator_id,
                    'reasons': ", ".join(reasons)
                })
        return JsonResponse(anomalies, safe=False)
    return JsonResponse({'status': 'error', 'message': 'Method not allowed'}, status=405)

@csrf_exempt
def api_customers(request, customer_id=None):
    if not check_authenticated(request):
        return JsonResponse({'status': 'error', 'message': 'Unauthorized'}, status=401)
        
    if request.method == 'GET':
        if customer_id:
            try:
                c = Customer.objects.get(id=customer_id)
                return JsonResponse({
                    'id': c.id,
                    'name': c.name,
                    'phone': c.phone,
                    'email': c.email,
                    'company_name': c.company_name
                })
            except Customer.DoesNotExist:
                return JsonResponse({'status': 'error', 'message': 'Customer not found'}, status=404)
        
        customers = list(Customer.objects.all().values())
        return JsonResponse(customers, safe=False)
        
    elif request.method == 'POST':
        if not check_admin_role(request):
            return JsonResponse({'status': 'error', 'message': 'Admin privilege required'}, status=403)
        try:
            data = json.loads(request.body)
            c = Customer.objects.create(
                name=data.get('name'),
                phone=data.get('phone'),
                email=data.get('email'),
                company_name=data.get('company_name')
            )
            return JsonResponse({'status': 'success', 'message': 'Customer added successfully', 'id': c.id})
        except Exception as e:
            return JsonResponse({'status': 'error', 'message': str(e)}, status=400)
            
    elif request.method == 'PUT':
        if not check_admin_role(request):
            return JsonResponse({'status': 'error', 'message': 'Admin privilege required'}, status=403)
        try:
            data = json.loads(request.body)
            c = Customer.objects.get(id=customer_id)
            c.name = data.get('name', c.name)
            c.phone = data.get('phone', c.phone)
            c.email = data.get('email', c.email)
            c.company_name = data.get('company_name', c.company_name)
            c.save()
            return JsonResponse({'status': 'success', 'message': 'Customer updated successfully'})
        except Customer.DoesNotExist:
            return JsonResponse({'status': 'error', 'message': 'Customer not found'}, status=404)
        except Exception as e:
            return JsonResponse({'status': 'error', 'message': str(e)}, status=400)
            
    elif request.method == 'DELETE':
        if not check_admin_role(request):
            return JsonResponse({'status': 'error', 'message': 'Admin privilege required'}, status=403)
        try:
            c = Customer.objects.get(id=customer_id)
            c.delete()
            return JsonResponse({'status': 'success', 'message': 'Customer deleted successfully'})
        except Customer.DoesNotExist:
            return JsonResponse({'status': 'error', 'message': 'Customer not found'}, status=404)
        except Exception as e:
            return JsonResponse({'status': 'error', 'message': str(e)}, status=400)

@csrf_exempt
def api_maintenance(request, maintenance_id=None):
    if not check_authenticated(request):
        return JsonResponse({'status': 'error', 'message': 'Unauthorized'}, status=401)
        
    if request.method == 'GET':
        if maintenance_id:
            try:
                m = Maintenance.objects.get(id=maintenance_id)
                return JsonResponse({
                    'id': m.id,
                    'equipment_id': m.equipment.equipment_id,
                    'equipment_name': m.equipment.equipment_name,
                    'maintenance_date': m.maintenance_date.strftime('%Y-%m-%d'),
                    'maintenance_type': m.maintenance_type,
                    'description': m.description,
                    'maintenance_cost': float(m.maintenance_cost),
                    'status': m.status
                })
            except Maintenance.DoesNotExist:
                return JsonResponse({'status': 'error', 'message': 'Record not found'}, status=404)
        
        maintenances = []
        for m in Maintenance.objects.all().order_by('-id'):
            maintenances.append({
                'id': m.id,
                'equipment_id': m.equipment.equipment_id,
                'equipment_name': m.equipment.equipment_name,
                'maintenance_date': m.maintenance_date.strftime('%Y-%m-%d'),
                'maintenance_type': m.maintenance_type,
                'description': m.description,
                'maintenance_cost': float(m.maintenance_cost),
                'status': m.status
            })
        return JsonResponse(maintenances, safe=False)
        
    elif request.method == 'POST':
        if not check_admin_role(request):
            return JsonResponse({'status': 'error', 'message': 'Admin privilege required'}, status=403)
        try:
            data = json.loads(request.body)
            equipment_id = data.get('equipment_id')
            asset = Asset.objects.get(equipment_id=equipment_id)
            
            m = Maintenance.objects.create(
                equipment=asset,
                maintenance_date=datetime.datetime.strptime(data.get('maintenance_date'), '%Y-%m-%d').date(),
                maintenance_type=data.get('maintenance_type'),
                description=data.get('description', ''),
                maintenance_cost=float(data.get('maintenance_cost', 0)),
                status=data.get('status', 'Pending')
            )
            return JsonResponse({'status': 'success', 'message': 'Maintenance record created', 'id': m.id})
        except Asset.DoesNotExist:
            return JsonResponse({'status': 'error', 'message': 'Asset not found'}, status=404)
        except Exception as e:
            return JsonResponse({'status': 'error', 'message': str(e)}, status=400)
            
    elif request.method == 'PUT':
        if not check_admin_role(request):
            return JsonResponse({'status': 'error', 'message': 'Admin privilege required'}, status=403)
        try:
            data = json.loads(request.body)
            m = Maintenance.objects.get(id=maintenance_id)
            
            equipment_id = data.get('equipment_id')
            if equipment_id:
                asset = Asset.objects.get(equipment_id=equipment_id)
                m.equipment = asset
                
            m.maintenance_date = datetime.datetime.strptime(data.get('maintenance_date'), '%Y-%m-%d').date()
            m.maintenance_type = data.get('maintenance_type', m.maintenance_type)
            m.description = data.get('description', m.description)
            m.maintenance_cost = float(data.get('maintenance_cost', m.maintenance_cost))
            m.status = data.get('status', m.status)
            m.save()
            return JsonResponse({'status': 'success', 'message': 'Maintenance record updated'})
        except Maintenance.DoesNotExist:
            return JsonResponse({'status': 'error', 'message': 'Record not found'}, status=404)
        except Asset.DoesNotExist:
            return JsonResponse({'status': 'error', 'message': 'Asset not found'}, status=404)
        except Exception as e:
            return JsonResponse({'status': 'error', 'message': str(e)}, status=400)
            
    elif request.method == 'DELETE':
        if not check_admin_role(request):
            return JsonResponse({'status': 'error', 'message': 'Admin privilege required'}, status=403)
        try:
            m = Maintenance.objects.get(id=maintenance_id)
            m.delete()
            return JsonResponse({'status': 'success', 'message': 'Maintenance record deleted'})
        except Maintenance.DoesNotExist:
            return JsonResponse({'status': 'error', 'message': 'Record not found'}, status=404)
        except Exception as e:
            return JsonResponse({'status': 'error', 'message': str(e)}, status=400)

