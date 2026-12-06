import datetime
import random
import time

class TrayState:
    ml_per_full_saturation = 500 #change depending on maximum water capacity of pot this is just a placeholder rn
    max_lamp_lux = 40000 #change depending on maximum lux output of lamp this is just a placeholder right now

    def __init__(self, soil_moisture=0.5, soil_temp=18.0, air_temp=18.0,
                 humidity=60.0, water_level=100.0, light_level=0.0):
        # Sensor readings
        self.soil_moisture = soil_moisture      # % (capacitive soil sensor)
        self.soil_temp = soil_temp              # °C (DS18B20)
        self.air_temp = air_temp                # °C (SHT31/DHT22)
        self.humidity = humidity                # % (SHT31/DHT22)
        self.water_level = water_level # % (SEN0308 water level)
        self.light_level = light_level          # lux (BH1750)

        # Actuator states
        self.heater_on = False
        self.pump_on = False
        self.vent_open = False
        self.light_on = False
        self.light_intensity = 0.0              # 0-100%

    # def step(self, dt=1.0):
    #     # Passive drift
    #     self.soil_moisture -= 0.05 * dt
    #     self.soil_temp += (self.air_temp - self.soil_temp) * 0.1 * dt
    #     self.air_temp += (18.0 - self.air_temp) * 0.05 * dt  # drifts to room ambient
    #     self.humidity += (50.0 - self.humidity) * 0.03 * dt
    #     self.light_level = self.light_intensity if self.light_on else 0.0

    #     # Actuator effects
    #     if self.heater_on:
    #         self.soil_temp += 0.8 * dt
    #         self.air_temp += 0.1 * dt  # minor bleed into air
    #     if self.pump_on and self.reservoir_level > 0:
    #         self.soil_moisture += 2.0 * dt
    #         self.reservoir_level -= 1.0 * dt
    #     if self.vent_open:
    #         self.humidity -= 3.0 * dt
    #         self.air_temp += (18.0 - self.air_temp) * 0.2 * dt  # pulls toward outside/room temp faster
    #     if self.light_on:
    #         self.air_temp += 0.05 * dt  # lights add a little heat (side effect, not control input)

    #     # Clamp + noise
    #     self.soil_moisture = max(0, min(100, self.soil_moisture + random.uniform(-0.3, 0.3)))
    #     self.soil_temp = max(0, self.soil_temp + random.uniform(-0.1, 0.1))
    #     self.air_temp = max(0, self.air_temp + random.uniform(-0.1, 0.1))
    #     self.humidity = max(0, min(100, self.humidity + random.uniform(-0.5, 0.5)))
    #     self.reservoir_level = max(0, self.reservoir_level)

    def as_dict(self):
        return {
            "soil_moisture": round(self.soil_moisture, 2),
            "soil_temp": round(self.soil_temp, 2),
            "air_temp": round(self.air_temp, 2),
            "humidity": round(self.humidity, 2),
            "water_level": round(self.water_level, 2),
            "light_level": round(self.light_level, 2),
            "heater_on": self.heater_on,
            "pump_on": self.pump_on,
            "vent_open": self.vent_open,
            "light_on": self.light_on,
            "light_intensity": self.light_intensity,
        }
    
    # private - only possible to be accessed inside the class
    # def __str__(self):
    #     return 'hello, this is tray'
    
# var = TrayState()

# print(var.as_dict())
# print(var.__str__())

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
    moisture_tolerance = 0.03 #if below 0.03 or 3% then no need to change. this is just to avoid wear on actual parts when we implement into irl environment
    
    def __init__(
            self, 
            i_state=TrayState(), 
            preset=presets["sweet_basil"],):
        self.state = i_state
        self.preset = preset
        self.lighting_deadband = self.preset['light_level_target'] * 0.15

        # may use it later for cleaner code
        # self.events = []
        # print(self.preset)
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

    # def apply_water(self, volume_ml):
    #     self.state.pump_on = True
    #     # NOTE: add control of a simulated pump in react native 
    #     delta_moisture = volume_ml / self.state.ml_per_full_saturation
    #     self.state.soil_moisture = min(1.0, self.state.soil_moisture + delta_moisture)
    #     self.state.pump_on = False
    #     print(f'NEW SOIL_MOISTURE DATA AFTER PUMPING: {self.state.soil_moisture}')

    def apply_light(self, lux_adjustment):
        old_intensity = self.state.light_intensity
        old_lux = self.state.light_level

        # convert the needed lux change into a percentage of max_lamp_lux
        delta_intensity = (lux_adjustment / self.state.max_lamp_lux) * 100.0

        new_intensity = max(0.0, min(100.0, old_intensity + delta_intensity))
        self.state.light_intensity = round(new_intensity, 1)
        self.state.light_on = self.state.light_intensity > 0.0

        # calculate the actual lux applied based on the new intensity and max_lamp_lux
        actual_lux_change = ((self.state.light_intensity - old_intensity) / 100.0) * self.state.max_lamp_lux
        self.state.light_level = round(max(0.0, old_lux + actual_lux_change), 2)

        print(f"LIGHT CHANGED BY: {actual_lux_change:+.1f} lux ({old_intensity}% -> {self.state.light_intensity}%)")
        print(f"NEW LIGHT_LEVEL DATA AFTER ADJUSTMENT: {self.state.light_level} lux")

    def light_handler(self):
        def estimate_light_amount(input_data, target):
            deficit = target - input_data

            if abs(deficit) <= self.lighting_deadband: #prevents flickering when within deadband range
                return 0.0

            return round(deficit, 1)

        print('Light Handler\n')
        estimate = estimate_light_amount(
            self.state.light_level,
            self.preset['light_level_target']
        )

        if estimate == 0:
            print("Light level is within deadband range. Holding current intensity.")
            print('-' * 70)
            return

        if estimate > 0:
            print(f"Light deficit of {estimate} lux. Increasing intensity...")
        else:
            print(f"Light excess of {abs(estimate)} lux. Dimming intensity...")

        self.apply_light(estimate)
        print('-' * 70)

    
    def apply_water(self, volume_ml):
        # cap delivery at what's actually left in the reservoir
        water_capacity_ml = self.state.water_level / 100 * self.state.ml_per_full_saturation  # or your own reservoir-capacity constant
        delivered_ml = min(volume_ml, water_capacity_ml)

        if delivered_ml <= 0:
            print("Reservoir empty — cannot pump. Flagging refill needed.")
            self.state.pump_on = False
            return

        self.state.pump_on = True
        delta_moisture = delivered_ml / self.state.ml_per_full_saturation
        self.state.soil_moisture = min(1.0, self.state.soil_moisture + delta_moisture)

        # deplete the reservoir by what was actually delivered
        self.state.water_level = max(0, self.state.water_level - (delivered_ml / self.state.ml_per_full_saturation * 100))

        print(f'NEW SOIL_MOISTURE DATA AFTER PUMPING: {self.state.soil_moisture}')
        # leave pump_on True here — let run()/step() turn it off on the next tick,
        # so the UI has a chance to observe it
    
    def pump_handler(self):
        def estimate_pump_amount(input_data, target):
            deficit = target - input_data

            if deficit <= self.moisture_tolerance:
                return 0.0

            #convert decimal to ml based off water capacity of pot
            # NOTE: choose a better model for water_ml added
            water_ml = deficit * self.state.ml_per_full_saturation 
            return round(water_ml, 1)

        print(f'Pump handler\n')
        estimate = estimate_pump_amount(self.state.soil_moisture, self.preset['soil_moisture_target'])

        if estimate <= 0:
            print("Soil moisture is balanced. Pump stays off.")
            print('-' * 70)
            # return input_data
            return


        # how we update soil_moisture sensor data in simulation
        # after adding water
        # NOTE: change it to realistic model later
        print(f"Pumping {estimate} mL of water...")
        self.apply_water(estimate)
    
        print("Watering complete.")
        
        
        print('-' * 70)
        
    def jiggle(self, dt = 1):
        # times to apply change
        # Passive drift
        # Second 1: soil_moisture = 50, Second 2: soil_moisure = 45
        self.state.soil_moisture -= 0.02 * dt
        # self.state.soil_temp += (self.air_temp - self.soil_temp) * 0.1 * dt
        # self.state.air_temp += (18.0 - self.air_temp) * 0.05 * dt  # drifts to room ambient
        # self.state.humidity += (50.0 - self.humidity) * 0.03 * dt
        self.state.light_level = max(0.0, self.state.light_level + random.uniform(-2500, 2500) * dt)
        print(f'New value for soil_moisture: {self.state.soil_moisture:.2f}')
        print(f'New value for light_level: {self.state.light_level:.2f}')
        print('-' * 70)
        
    
    def run(self):
        while True:
            now = datetime.datetime.now()
            t = now.strftime("%I:%M:%S %p")
            print(t)  # Example output: 07:15:30 PM
            print(self.state.as_dict())

            self.pump_handler()
            # self.vent_handler()
            # self.heat_handler()
            self.light_handler()
            
            print('JIIGGLE TIME')
            self.jiggle()
            time.sleep(1)
            

    # def listen(self):
    #     '''
    #     Purpose: update the event list
    #     '''
    #     while True:
    #         now = datetime.datetime.now()
    #         t = now.strftime("%I:%M:%S %p")
    #         print(t)  # Example output: 07:15:30 PM

    #         #### Lister for air temp

    #         print(f'\nChecking air temp (run time={t}) ')
    #         print(f'state temp = {self.state.air_temp}')
    #         print(f'target temp = {self.preset['air_temp_target']}')
            
    #         dif = self.preset['air_temp_target'] - self.state.air_temp
    #         print(f'dif = {dif}')
            
    #         dif_percentage = (abs(dif)/self.state.air_temp * 100)
            
    #         print(f'dif/target air temp = {dif_percentage:.2f} %')
    #         if dif_percentage > 10:
    #             print(f'add an event to control air temp')
    #             # we need a list of events
    #             # self.events.append('vent_window')
                
            
    #         time.sleep(1)

initial_tray_state = TrayState()
# print(initial_tray_state.soil_moisture)
# print(initial_tray_state.air_temp)


controller = Controller(initial_tray_state, presets["sweet_basil"])
# print(f'Controller preset: {controller.preset}')
# print(f'Controller state: {controller.state}')
# print(f'Controller state soil_moisture data: {controller.state.soil_moisture}')
# controller.listen()
controller.run()