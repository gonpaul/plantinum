import datetime
import random
import time

TrayState = {
    'soil_moisture': 50 
}

class TrayState:
    def __init__(self, soil_moisture=50.0, soil_temp=18.0, air_temp=18.0,
                 humidity=60.0, reservoir_level=100.0, light_level=0.0):
        # Sensor readings
        self.soil_moisture = soil_moisture      # % (capacitive soil sensor)
        self.soil_temp = soil_temp              # °C (DS18B20)
        self.air_temp = air_temp                # °C (SHT31/DHT22)
        self.humidity = humidity                # % (SHT31/DHT22)
        self.reservoir_level = reservoir_level  # % (SEN0308 water level)
        self.light_level = light_level          # lux (BH1750)

        # Actuator states
        self.heater_on = False
        self.pump_on = False
        self.vent_open = False
        self.light_on = False
        self.light_intensity = 0.0              # 0-100%

    def step(self, dt=1.0):
        # Passive drift
        self.soil_moisture -= 0.5 * dt
        self.soil_temp += (self.air_temp - self.soil_temp) * 0.1 * dt
        self.air_temp += (18.0 - self.air_temp) * 0.05 * dt  # drifts to room ambient
        self.humidity += (50.0 - self.humidity) * 0.03 * dt
        self.light_level = self.light_intensity if self.light_on else 0.0

        # Actuator effects
        if self.heater_on:
            self.soil_temp += 0.8 * dt
            self.air_temp += 0.1 * dt  # minor bleed into air
        if self.pump_on and self.reservoir_level > 0:
            self.soil_moisture += 2.0 * dt
            self.reservoir_level -= 1.0 * dt
        if self.vent_open:
            self.humidity -= 3.0 * dt
            self.air_temp += (18.0 - self.air_temp) * 0.2 * dt  # pulls toward outside/room temp faster
        if self.light_on:
            self.air_temp += 0.05 * dt  # lights add a little heat (side effect, not control input)

        # Clamp + noise
        self.soil_moisture = max(0, min(100, self.soil_moisture + random.uniform(-0.3, 0.3)))
        self.soil_temp = max(0, self.soil_temp + random.uniform(-0.1, 0.1))
        self.air_temp = max(0, self.air_temp + random.uniform(-0.1, 0.1))
        self.humidity = max(0, min(100, self.humidity + random.uniform(-0.5, 0.5)))
        self.reservoir_level = max(0, self.reservoir_level)

    def as_dict(self):
        return {
            "soil_moisture": round(self.soil_moisture, 2),
            "soil_temp": round(self.soil_temp, 2),
            "air_temp": round(self.air_temp, 2),
            "humidity": round(self.humidity, 2),
            "reservoir_level": round(self.reservoir_level, 2),
            "light_level": round(self.light_level, 2),
            "heater_on": self.heater_on,
            "pump_on": self.pump_on,
            "vent_open": self.vent_open,
            "light_on": self.light_on,
            "light_intensity": self.light_intensity,
        }
    
    # private - only possible to be accessed inside the class
    def __str__(self):
        return 'hello, this is tray'
    
var = TrayState()

print(var.as_dict())
print(var.__str__())

'''
# user uses class
var = TrayState()

print(var.__str__())

l = [1, 2, 3]
print(l)
# print(l.__str__())

my_set = set(hello='hello')
print(my_set)
my_int = int(3)
print(my_int)

# user accesses our app

# initial_tray_state = TrayState(air_temp=30)
'''    

presets = {
    "sweet_basil": {
        "soil_moisture_target": 0.5,   # 50%
        "air_temp_target": 25,         # 25 degrees Celsius
        "soil_temp_target": 26,        # 26 degrees Celsius
        "light_level_target": 30000,   # 30000 lux
    }
}


# it should manage the operation of our tray
# based on the data stream of our sensors
# it means that every now and then it should
# run the if conditions for each sensor
# emit events if any actuator change should be done
# control the actuators

# implement checking if conditions
# come up with events and implement actuator controls 
class Controller:
    def __init__(
            self, 
            i_state=TrayState(), 
            preset=presets["sweet_basil"]):
        self.state = i_state
        self.preset = preset
        self.events = []
        print(self.preset)
        
    # what if conditions we need
    # compute difference between sensor data and target data at eact t
    # checks in 1 s intervals
    # actuators to control: led strip, heater mat, water pump and vent window
    # events: water pump (on with quantity, off) 
    # and vent window (on with temp/off),
    # led strip (on with intensity, off), heater mat(on with temp, off)
    # Example: heater_mat event triggers -> heater_mat_handler()
    
    # Listen for changes -> emit events -> handle actuator controls based on
    # events
    events = {
        'air_temp'
    }

    def listen(self):
        '''
        Purpose: update the event list
        '''
        while True:
            now = datetime.datetime.now()
            t = now.strftime("%I:%M:%S %p")
            print(t)  # Example output: 07:15:30 PM

            #### Lister for air temp

            print(f'\nChecking air temp (run time={t}) ')
            print(f'state temp = {self.state.air_temp}')
            print(f'target temp = {self.preset['air_temp_target']}')
            
            dif = self.preset['air_temp_target'] - self.state.air_temp
            print(f'dif = {dif}')
            
            dif_percentage = (abs(dif)/self.state.air_temp * 100)
            
            print(f'dif/target air temp = {dif_percentage:.2f} %')
            if dif_percentage > 10:
                print(f'add an event to control air temp')
                # we need a list of events
                self.events.append('vent_window')
                
            
            time.sleep(1)

initial_tray_state = TrayState()
print(initial_tray_state.soil_moisture)
print(initial_tray_state.air_temp)


controller = Controller(initial_tray_state, presets["sweet_basil"])
print(f'Controller preset: {controller.preset}')
print(f'Controller state: {controller.state}')
print(f'Controller state soil_moisture data: {controller.state.soil_moisture}')

controller.listen()